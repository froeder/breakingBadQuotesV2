import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Platform as RNPlatform, StyleSheet, ToastAndroid } from 'react-native';

import { HelloWave } from '@/components/hello-wave';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';

type BreakingBadQuote = {
  quote: string;
  author: string;
};

export default function HomeScreen() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [originalQuote, setOriginalQuote] = useState<BreakingBadQuote | null>(null);
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);

  const STORAGE_KEY = 'bb_favorites_v1';

  async function handleGenerateQuote() {
    setLoading(true);
    setError(null);
    setTranslatedText(null);
    try {
      const quoteResponse = await fetch('https://api.breakingbadquotes.xyz/v1/quotes');
      if (!quoteResponse.ok) {
        throw new Error('Falha ao buscar frase');
      }
      const quoteJson: BreakingBadQuote[] = await quoteResponse.json();
      const first = quoteJson[0];
      setOriginalQuote(first);

      const translateUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=pt&dt=t&q=${encodeURIComponent(
        first.quote
      )}`;
      const translateResponse = await fetch(translateUrl);
      if (!translateResponse.ok) {
        throw new Error('Falha ao traduzir a frase');
      }
      const translateText = await translateResponse.text();
      let translateJson: any;
      try {
        translateJson = JSON.parse(translateText);
      } catch {
        throw new Error('Resposta de tradução inválida');
      }
      // Response example: [[["Texto traduzido","Original",null,null, ...]], null, "pt", ...]
      const segments: any[] | undefined = translateJson?.[0];
      const joined = Array.isArray(segments)
        ? segments
            .map((s) => (Array.isArray(s) && typeof s[0] === 'string' ? s[0] : ''))
            .join('')
        : undefined;
      const decoded = joined ? decodeHtmlEntities(joined) : undefined;
      if (!decoded) {
        throw new Error('Tradução não disponível');
      }
      setTranslatedText(decoded);
      // After new translation, recompute favorite status
      const id = computeId(decoded, first.author);
      const exists = await favoriteExists(id);
      setIsFavorite(exists);
    } catch (e: any) {
      setError(e?.message ?? 'Ocorreu um erro');
    } finally {
      setLoading(false);
    }
  }

  function decodeHtmlEntities(input: string) {
    return input
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>');
  }

  function computeId(text: string, author?: string | null) {
    const input = JSON.stringify({ text, author: author ?? null });
    let hash = 5381;
    for (let i = 0; i < input.length; i++) {
      hash = (hash * 33) ^ input.charCodeAt(i);
    }
    return 'q_' + (hash >>> 0).toString(16);
  }

  async function favoriteExists(id: string) {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const arr = JSON.parse(raw) as Array<{ id: string }>;
      return Array.isArray(arr) && arr.some((q) => q.id === id);
    } catch {
      return false;
    }
  }

  async function toggleFavorite() {
    if (!translatedText) return;
    const id = computeId(translatedText, originalQuote?.author);
    try {
      const raw = (await AsyncStorage.getItem(STORAGE_KEY)) || '[]';
      const list = (JSON.parse(raw) as any[]).filter(Boolean);
      const exists = list.some((q) => q?.id === id);
      let next;
      if (exists) {
        next = list.filter((q) => q.id !== id);
        setIsFavorite(false);
      } else {
        next = [
          ...list,
          {
            id,
            text: translatedText,
            author: originalQuote?.author ?? null,
          },
        ];
        setIsFavorite(true);
      }
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
      if (RNPlatform.OS === 'android') {
        ToastAndroid.show(exists ? 'Removida dos favoritos' : 'Adicionada aos favoritos', ToastAndroid.SHORT);
      }
    } catch {
      // Ignore errors silently for now
    }
  }

  useEffect(() => {
    // Reset favorite flag when text changes externally
    setIsFavorite(false);
  }, [translatedText]);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#e9f5ef', dark: '#0b3d2e' }}
      headerImage={
        <Image
          source={require('@/assets/images/icone-index.png')}
          style={styles.reactLogo}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Bem Vindo!</ThemedText>
        <HelloWave />
      </ThemedView>
      
      <ThemedView style={styles.stepContainer}>
 
        <ThemedText>
          {`Gere frases icônicas da Série Breaking Bad.`}
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Gerar frase</ThemedText>
        <Pressable
          onPress={handleGenerateQuote}
          style={styles.button}
          disabled={loading}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ThemedText type="defaultSemiBold" style={styles.buttonText}>
            {loading ? 'Gerando...' : 'Gerar frase'}
          </ThemedText>
        </Pressable>
        {loading && (
          <ThemedView style={styles.loadingContainer}>
            <ActivityIndicator />
          </ThemedView>
        )}
        {error && (
          <ThemedView style={styles.cardError}>
            <ThemedText>{error}</ThemedText>
          </ThemedView>
        )}
        {!loading && (translatedText || originalQuote) && (
          <ThemedView style={styles.card}>
            {translatedText ? (
              <>
                <ThemedView style={styles.quoteRow}>
                  <ThemedText style={[styles.quoteText, styles.quoteFlex]}>
                    “{translatedText}”
                  </ThemedText>
                  <Pressable
                    onPress={toggleFavorite}
                    style={styles.favInlineButton}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <IconSymbol
                      name={isFavorite ? 'heart.fill' : 'heart'}
                      size={24}
                      color={isFavorite ? '#cc2030' : '#687076'}
                    />
                  </Pressable>
                </ThemedView>
                {originalQuote?.author ? (
                  <ThemedText style={styles.authorText}>— {originalQuote.author}</ThemedText>
                ) : null}
              </>
            ) : null}
          </ThemedView>
        )}
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: '100%',
    width: '100%',
    bottom: 0,
    left: 0,
  },
  button: {
    alignSelf: 'stretch',
    backgroundColor: '#0b3d2e', // BB green
    paddingHorizontal: 22,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F9D342', // BB yellow accent
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    alignItems: 'center',
  },
  buttonText: {
    color: '#F9D342',
    fontSize: 18,
  },
  loadingContainer: {
    marginTop: 8,
  },
  card: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#c9d4cf',
    backgroundColor: 'transparent',
    gap: 8,
  },
  quoteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  quoteFlex: {
    flex: 1,
  },
  favButton: {
    alignSelf: 'flex-end',
    padding: 10,
    marginBottom: 6,
  },
  favInlineButton: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  cardError: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#cc0000',
  },
  quoteText: {
    fontSize: 20,
    lineHeight: 28,
    fontStyle: 'italic',
  },
  authorText: {
    marginTop: 8,
    fontSize: 14,
    opacity: 0.6,
  },
});

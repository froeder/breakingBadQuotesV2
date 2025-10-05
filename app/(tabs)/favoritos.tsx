import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Image, Pressable, StyleSheet } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';

type SavedQuote = {
  id: string;
  text: string;
  author?: string | null;
};

const STORAGE_KEY = 'bb_favorites_v1';

export default function FavoritosScreen() {
  const [items, setItems] = useState<SavedQuote[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setItems([]);
      } else {
        const parsed = JSON.parse(raw) as SavedQuote[];
        setItems(Array.isArray(parsed) ? parsed : []);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load();
      return undefined;
    }, [load])
  );

  const remove = async (id: string) => {
    const next = items.filter((q) => q.id !== id);
    setItems(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const clearAll = async () => {
    Alert.alert('Limpar favoritos', 'Deseja remover todas as frases?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          setItems([]);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([]));
        },
      },
    ]);
  };

  return (
    <ParallaxScrollView
        headerBackgroundColor={{ light: '#e9f5ef', dark: '#0b3d2e' }}
        headerImage={
        <Image
            source={require('@/assets/images/icone-favorito.png')}
            style={styles.reactLogo}
        />
    }>
      <ThemedView style={styles.headerRow}>
        <ThemedText type="title">Favoritos</ThemedText>
        {items.length > 0 ? (
          <Pressable onPress={clearAll} style={styles.clearButton}>
            <ThemedText type="defaultSemiBold" style={styles.clearText}>Limpar</ThemedText>
          </Pressable>
        ) : null}
      </ThemedView>

      {loading ? (
        <ThemedText>Carregando...</ThemedText>
      ) : items.length === 0 ? (
        <ThemedText>Nenhuma frase favoritada ainda.</ThemedText>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={() => <ThemedView style={styles.separator} />}
          renderItem={({ item }) => (
            <ThemedView style={styles.itemCard}>
              <ThemedText style={styles.itemQuote}>“{item.text}”</ThemedText>
              {item.author ? <ThemedText style={styles.itemAuthor}>— {item.author}</ThemedText> : null}
              <Pressable onPress={() => remove(item.id)} style={styles.trashButton}>
                <IconSymbol name="trash.fill" size={22} color={'#cc0000'} />
              </Pressable>
            </ThemedView>
          )}
        />
      )}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  separator: {
    height: 12,
  },
  reactLogo: {
    height: '100%',
    width: '100%',
    bottom: 0,
    left: 0,
  },
  itemCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#c9d4cf',
  },
  itemQuote: {
    fontSize: 16,
    lineHeight: 24,
  },
  itemAuthor: {
    marginTop: 6,
    opacity: 0.6,
  },
  trashButton: {
    position: 'absolute',
    right: 12,
    top: 12,
    padding: 4,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#c9d4cf',
  },
  clearText: {
    opacity: 0.8,
  },
});



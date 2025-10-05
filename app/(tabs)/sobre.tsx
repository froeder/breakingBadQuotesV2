import { Image, StyleSheet } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function SobreScreen() {
  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#e9f5ef', dark: '#0b3d2e' }}
      headerImage={
      <Image
          source={require('@/assets/images/icone-sobre.png')}
          style={styles.reactLogo}
      />
    }>
      <ThemedView style={styles.section}>
        <ThemedText type="title">Sobre</ThemedText>
        <ThemedText>
          {`Frases BrBa é um app simples para gerar frases icônicas da série Breaking Bad.`}
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Como funciona</ThemedText>
        <ThemedText>
          {`Ao tocar em "Gerar frase", o app busca uma citação em `}
          <ThemedText type="defaultSemiBold">api.breakingbadquotes.xyz</ThemedText>
          {` e traduz automaticamente para o português usando o Google Translate.`}
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">APIs utilizadas</ThemedText>
        <ThemedText>- Breaking Bad Quotes API</ThemedText>
        <ThemedText>- Google Cloud Translate API</ThemedText>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Configuração necessária</ThemedText>
        <ThemedText>
          {`Nenhuma configuração adicional é necessária para tradução: usamos o endpoint público do Google Translate.`}
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  section: {
    gap: 8,
    marginBottom: 12,
  },
  reactLogo: {
    height: '100%',
    width: '100%',
    bottom: 0,
    left: 0,
  },
});



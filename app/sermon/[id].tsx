import { useEffect, useState } from 'react';
import {
  ActivityIndicator, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams } from 'expo-router';
import { getSermonPages, type SermonPage } from '../../src/api';

type Segment = { type: 'heading' | 'body'; text: string };

// Detect runs of 2+ consecutive ALL-CAPS words (≥3 alpha chars each) as headings
const HEADING_RE = /([A-Z]{3,}(?:\s+[A-Z]{3,})+)/g;

function parseSegments(text: string): Segment[] {
  const segments: Segment[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  HEADING_RE.lastIndex = 0;

  while ((match = HEADING_RE.exec(text)) !== null) {
    if (match.index > lastIdx) {
      const body = text.slice(lastIdx, match.index).trim();
      if (body) segments.push({ type: 'body', text: body });
    }
    segments.push({ type: 'heading', text: match[1].trim() });
    lastIdx = match.index + match[0].length;
  }

  const remaining = text.slice(lastIdx).trim();
  if (remaining) segments.push({ type: 'body', text: remaining });

  return segments;
}

export default function SermonReaderScreen() {
  const { id, title } = useLocalSearchParams<{ id: string; title: string }>();
  const [pages, setPages] = useState<SermonPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSermonPages(Number(id))
      .then(setPages)
      .catch(() => setError('Failed to load sermon content.'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: title ?? 'Sermon',
          headerStyle: { backgroundColor: '#6a1b9a' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />
      <SafeAreaView style={styles.container} edges={['bottom']}>
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#6a1b9a" />
            <Text style={styles.loadingText}>Loading sermon…</Text>
          </View>
        ) : error ? (
          <View style={styles.centered}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.content}>
            {pages.map((page, pageIdx) => (
              <View key={page.pageNumber} style={styles.page}>
                {pageIdx > 0 && <View style={styles.pageDivider} />}
                <View style={styles.pageLabel}>
                  <View style={styles.pageLabelLine} />
                  <Text style={styles.pageLabelText}>Page {page.pageNumber}</Text>
                  <View style={styles.pageLabelLine} />
                </View>
                {parseSegments(page.text).map((seg, i) =>
                  seg.type === 'heading' ? (
                    <Text key={i} style={styles.heading}>{seg.text}</Text>
                  ) : (
                    <Text key={i} style={styles.body}>{seg.text}</Text>
                  )
                )}
              </View>
            ))}
          </ScrollView>
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { color: '#888', fontSize: 14 },
  errorText: { color: '#c62828', fontSize: 15 },
  content: { padding: 20, paddingBottom: 48 },
  page: { marginBottom: 8 },
  pageDivider: { height: 1, backgroundColor: '#e8e0f0', marginVertical: 28 },
  pageLabel: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  pageLabelLine: { flex: 1, height: 1, backgroundColor: '#e0d6f0' },
  pageLabelText: { fontSize: 11, fontWeight: '700', color: '#9c6bc9', letterSpacing: 1.5, textTransform: 'uppercase' },
  heading: { fontSize: 17, fontWeight: '800', color: '#2d1a4a', marginTop: 20, marginBottom: 8, letterSpacing: 0.3, lineHeight: 26 },
  body: { fontSize: 16, color: '#2a2a2a', lineHeight: 28, marginBottom: 4 },
});

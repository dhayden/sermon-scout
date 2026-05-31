import { useEffect, useState, useCallback } from 'react';
import {
  ActivityIndicator, FlatList, Pressable, RefreshControl,
  StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getSermonDocs, type SermonDoc } from '../../src/api';

export default function DocsScreen() {
  const [docs, setDocs] = useState<SermonDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const data = await getSermonDocs();
      setDocs(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#6a1b9a" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={docs}
        keyExtractor={d => d.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor="#6a1b9a" />}
        contentContainerStyle={docs.length === 0 ? styles.emptyContainer : styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="library-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No sermon PDFs yet.</Text>
            <Text style={styles.emptySubtext}>Upload PDFs through the web admin panel.</Text>
          </View>
        }
        renderItem={({ item: doc }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() => router.push({ pathname: '/sermon/[id]', params: { id: doc.id, title: doc.title } })}
          >
            <View style={styles.cardLeft}>
              <Ionicons name="document-text" size={32} color="#6a1b9a" />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.title}>{doc.title}</Text>
              <Text style={styles.fileName}>{doc.fileName}</Text>
              <View style={styles.row}>
                <Text style={styles.meta}>{doc.pageCount} pages</Text>
                <Text style={styles.dot}>·</Text>
                <Text style={styles.meta}>{new Date(doc.uploadedAt).toLocaleDateString()}</Text>
                <Text style={styles.dot}>·</Text>
                <View style={[styles.badge, doc.isIndexed ? styles.badgeIndexed : styles.badgePending]}>
                  <Text style={[styles.badgeText, doc.isIndexed ? styles.badgeIndexedText : styles.badgePendingText]}>
                    {doc.isIndexed ? 'Indexed' : 'Pending'}
                  </Text>
                </View>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#ccc" style={styles.chevron} />
          </Pressable>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 12 },
  emptyContainer: { flex: 1 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, gap: 8 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#333' },
  emptySubtext: { fontSize: 14, color: '#888', textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', paddingVertical: 18, paddingHorizontal: 14, gap: 14, backgroundColor: '#fff', borderRadius: 10 },
  cardPressed: { backgroundColor: '#f5f0fb' },
  cardLeft: { paddingTop: 2 },
  cardBody: { flex: 1, gap: 6 },
  title: { fontSize: 16, fontWeight: '700', color: '#111', lineHeight: 22 },
  fileName: { fontSize: 12, color: '#aaa' },
  meta: { fontSize: 13, color: '#888' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 2 },
  dot: { color: '#ccc' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  badgeIndexed: { backgroundColor: '#ede7f6' },
  badgePending: { backgroundColor: '#f5f5f5' },
  badgeText: { fontSize: 11, fontWeight: '600' },
  badgeIndexedText: { color: '#6a1b9a' },
  badgePendingText: { color: '#888' },
  chevron: { marginLeft: 4 },
  separator: { height: 1, backgroundColor: '#f0f0f0', marginHorizontal: 14 },
});

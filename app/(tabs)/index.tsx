import { useState, useRef, useCallback } from 'react';
import {
  ActivityIndicator, FlatList, KeyboardAvoidingView, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { chatSearch, type Citation } from '../../src/api';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  citations?: Citation[];
  error?: boolean;
}

const SUGGESTIONS = [
  "What did Bro. Sowders teach about long hair?",
  "What did he teach about baptism?",
  "What are his teachings on the church order?",
  "What does he say about the new birth?",
];

export default function SearchScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<FlatList>(null);

  const send = useCallback(async (question: string) => {
    if (!question.trim() || loading) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: question };
    setMessages(m => [...m, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await chatSearch(question);
      setMessages(m => [...m, { id: (Date.now() + 1).toString(), role: 'ai', text: res.answer, citations: res.citations }]);
    } catch {
      setMessages(m => [...m, { id: (Date.now() + 1).toString(), role: 'ai', text: 'Sorry, something went wrong. Please try again.', error: true }]);
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [loading]);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {messages.length === 0 ? (
          <ScrollView contentContainerStyle={styles.suggestions}>
            <Text style={styles.suggestLabel}>Try asking:</Text>
            {SUGGESTIONS.map(s => (
              <Pressable key={s} style={styles.chip} onPress={() => send(s)}>
                <Text style={styles.chipText}>{s}</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={m => m.id}
            contentContainerStyle={styles.messages}
            renderItem={({ item: msg }) => (
              <View style={[styles.bubble, msg.role === 'user' ? styles.userBubble : styles.aiBubble]}>
                {msg.role === 'ai' && <Text style={styles.aiLabel}>AI Answer</Text>}
                <Text style={[styles.bubbleText, msg.role === 'user' && styles.userText, msg.error && styles.errorText]}>
                  {msg.text}
                </Text>
                {msg.citations && msg.citations.length > 0 && (
                  <View style={styles.citations}>
                    <Text style={styles.citationsLabel}>Sources:</Text>
                    {msg.citations.map((c, i) => (
                      <Text key={i} style={styles.citationText}>{c.documentTitle} — p.{c.pageNumber}</Text>
                    ))}
                  </View>
                )}
              </View>
            )}
          />
        )}

        {loading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#6a1b9a" />
            <Text style={styles.loadingText}>Searching sermons…</Text>
          </View>
        )}

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Ask about the sermons…"
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => send(input)}
            returnKeyType="send"
            multiline
            maxLength={500}
          />
          <Pressable
            style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
            onPress={() => send(input)}
            disabled={!input.trim() || loading}
          >
            <Text style={styles.sendBtnText}>↑</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  flex: { flex: 1 },
  suggestions: { padding: 20, gap: 10 },
  suggestLabel: { color: '#888', marginBottom: 8, fontSize: 14 },
  chip: { borderWidth: 1, borderColor: '#6a1b9a', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, alignSelf: 'flex-start' },
  chipText: { color: '#6a1b9a', fontSize: 14 },
  messages: { padding: 16, gap: 12 },
  bubble: { maxWidth: '85%', borderRadius: 16, padding: 12 },
  userBubble: { backgroundColor: '#6a1b9a', alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  aiBubble: { backgroundColor: '#f5f5f5', alignSelf: 'flex-start', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#e0e0e0' },
  aiLabel: { fontSize: 11, color: '#888', marginBottom: 4 },
  bubbleText: { fontSize: 15, color: '#222', lineHeight: 22 },
  userText: { color: '#fff' },
  errorText: { color: '#c62828' },
  citations: { marginTop: 10, borderTopWidth: 1, borderTopColor: '#ddd', paddingTop: 8 },
  citationsLabel: { fontSize: 11, fontWeight: '700', color: '#888', marginBottom: 4 },
  citationText: { fontSize: 12, color: '#888', marginBottom: 2 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingBottom: 8 },
  loadingText: { color: '#888', fontSize: 14 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', padding: 12, borderTopWidth: 1, borderTopColor: '#eee', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, maxHeight: 120 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#6a1b9a', justifyContent: 'center', alignItems: 'center' },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
});

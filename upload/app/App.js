import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, BackHandler, useColorScheme, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as S from './src/screens';
import { Theme, light, dark } from './src/ui';

const TABS = ['Home', 'Packages', 'Gallery', 'Bookings', 'Support'];
const EMPTY = { user: null, bookings: [], favs: [], notes: {}, theme: null };

export default function App() {
  const system = useColorScheme();
  const [data, setData] = useState(null);
  const [stack, setStack] = useState([{ name: 'Login' }]);
  const [msg, setMsg] = useState('');
  const timer = useRef(null);

  useEffect(() => {
    AsyncStorage.getItem('af').then(v => {
      const d = { ...EMPTY, ...(v ? JSON.parse(v) : {}) };
      setData(d);
      if (d.user) setStack([{ name: 'Home' }]);
    }).catch(() => setData(EMPTY));
  }, []);
  useEffect(() => { if (data) AsyncStorage.setItem('af', JSON.stringify(data)).catch(() => {}); }, [data]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length < 2) return false;
      setStack(stack.slice(0, -1));
      return true;
    });
    return () => sub.remove();
  }, [stack]);

  if (!data) return null;
  const isDark = (data.theme || system) === 'dark';
  const t = isDark ? dark : light;
  const route = stack[stack.length - 1];
  const Current = S[route.name];
  const nav = {
    go: (name, params) => setStack([...stack, { name, params }]),
    back: () => setStack(stack.slice(0, -1)),
    reset: (name, params) => setStack([{ name, params }]),
    tab: name => setStack([{ name }]),
    set: patch => setData(d => ({ ...d, ...patch })),
    toast: m => { setMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), 2500); },
  };
  const link = (label, onPress) => <Pressable accessibilityRole="button" onPress={onPress} style={{ minHeight: 48, minWidth: 64, justifyContent: 'center', paddingHorizontal: 8 }}><Text style={{ color: t.br, fontWeight: '700' }}>{label}</Text></Pressable>;

  return (
    <SafeAreaProvider>
      <Theme.Provider value={t}>
        <View style={{ flex: 1, backgroundColor: t.bg }}>
        <SafeAreaView style={{ flex: 1, width: '100%', maxWidth: 420, alignSelf: 'center' }}>
          <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8 }}>
            {stack.length > 1 ? link('‹ Back', nav.back) : <View />}
            {link(isDark ? '☀ Light' : '☾ Dark', () => nav.set({ theme: isDark ? 'light' : 'dark' }))}
          </View>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <Current key={route.name + stack.length} params={route.params} data={data} {...nav} />
          </KeyboardAvoidingView>
          {msg ? <Text accessibilityLiveRegion="polite" style={{ margin: 8, padding: 12, borderRadius: 8, backgroundColor: t.ink, color: t.bg }}>✓ {msg}</Text> : null}
          {data.user && route.name !== 'Login' && (
            <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: t.line }}>
              {TABS.map(n => <Pressable key={n} accessibilityRole="tab" accessibilityState={{ selected: route.name === n }} onPress={() => nav.tab(n)} style={{ flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 12, color: route.name === n ? t.br : t.mut, fontWeight: route.name === n ? '700' : '400' }}>{n}</Text>
              </Pressable>)}
            </View>
          )}
        </SafeAreaView>
        </View>
      </Theme.Provider>
    </SafeAreaProvider>
  );
}

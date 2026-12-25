import React, { createContext, useContext } from 'react';
import { Text, View, Pressable, TextInput, Image, ScrollView, Modal } from 'react-native';
import { PICS } from './data';
export const light = { bg: '#faf8f4', card: '#ffffff', ink: '#241f1b', mut: '#6d625a', br: '#855a2e', on: '#ffffff', line: '#e4dcd1' };
export const dark = { bg: '#1b1714', card: '#252019', ink: '#f3eee6', mut: '#b7aba0', br: '#d0a06c', on: '#201812', line: '#40372e' };
export const Theme = createContext(light);
export const useT = () => useContext(Theme);
export function T({ children, size = 16, bold, muted, color, style }) {
  const t = useT();
  return <Text style={[{ fontSize: size, color: color || (muted ? t.mut : t.ink), fontWeight: bold ? '700' : '400', marginBottom: 6 }, style]}>{children}</Text>;
}
export function Btn({ title, onPress, alt, off, label, style }) {
  const t = useT();
  return <Pressable accessibilityRole="button" accessibilityLabel={label || title} accessibilityState={{ disabled: !!off }} disabled={off} onPress={onPress}
    style={({ pressed }) => [{ minHeight: 48, minWidth: 48, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1, borderColor: t.br, backgroundColor: alt ? 'transparent' : t.br, alignItems: 'center', justifyContent: 'center', marginBottom: 8, opacity: off ? 0.35 : pressed ? 0.7 : 1 }, style]}>
    <Text style={{ color: alt ? t.br : t.on, fontWeight: '700' }}>{title}</Text>
  </Pressable>;
}
export const Row = ({ children }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
export function Card({ children }) { const t = useT(); return <View style={{ backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 12 }}>{children}</View>; }
export const Pic = ({ n, ratio = 4 / 3, label }) => (
  <View style={{ width: '100%', aspectRatio: ratio, borderRadius: 8, overflow: 'hidden', marginBottom: 8 }}>
    <Image source={PICS[n % PICS.length]} accessibilityLabel={label || 'Illustrated sample photo ' + (n + 1)} resizeMode="cover" style={{ position: 'absolute', width: '100%', height: '100%' }} />
  </View>
);
export function Input({ label, error, ...p }) {
  const t = useT();
  return <View style={{ marginBottom: 8 }}><T bold size={14}>{label}</T>
    <TextInput accessibilityLabel={label} placeholderTextColor={t.mut} {...p} style={{ minHeight: p.multiline ? 100 : 48, borderWidth: 1, borderColor: error ? '#c0392b' : t.line, borderRadius: 8, paddingHorizontal: 12, color: t.ink, backgroundColor: t.card, textAlignVertical: p.multiline ? 'top' : 'center' }} />
    {error ? <T size={13} color="#c0392b">{error}</T> : null}</View>;
}
export const Screen = ({ title, children }) => <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">{title ? <T size={26} bold>{title}</T> : null}{children}</ScrollView>;
export function Dialog({ open, onClose, children }) {
  const t = useT();
  return <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}><View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,.6)', justifyContent: 'center', padding: 24 }}><View style={{ backgroundColor: t.card, borderRadius: 12, padding: 16 }}>{children}</View></View></Modal>;
}

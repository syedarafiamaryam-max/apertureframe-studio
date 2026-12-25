import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import { PACKS, ADDONS, TIMES, rs, total, days, taken } from './data';
import { T, Btn, Row, Card, Pic, Input, Screen, Dialog } from './ui';
const pack = id => PACKS.find(p => p.id === id);
const toggle = (a, x) => a.includes(x) ? a.filter(v => v !== x) : [...a, x];
const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export function Login({ set, reset }) {
  const [isNew, setNew] = useState(false), [name, setName] = useState(''), [email, setEmail] = useState(''), [pw, setPw] = useState(''), [show, setShow] = useState(false);
  const ok = emailOk(email) && pw.length >= 6 && (!isNew || name.trim());
  const enter = user => { set({ user }); reset('Home'); };
  return <Screen title="ApertureFrame Studio">
    <Row><Btn title="Log in" alt={isNew} onPress={() => setNew(false)} /><Btn title="Sign up" alt={!isNew} onPress={() => setNew(true)} /></Row>
    {isNew && <Input label="Full name" value={name} onChangeText={setName} />}
    <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" error={email && !emailOk(email) ? 'Enter an email like name@example.com' : ''} />
    <Input label="Password" value={pw} onChangeText={setPw} secureTextEntry={!show} error={pw && pw.length < 6 ? 'Use at least 6 characters' : ''} />
    <Btn alt title={show ? 'Hide password' : 'Show password'} onPress={() => setShow(!show)} />
    <Btn title={isNew ? 'Create account' : 'Log in'} off={!ok} onPress={() => enter(name.trim() || email.split('@')[0])} />
    <Btn alt title="Demo Login" onPress={() => enter('Demo Student')} />
    <T muted size={13}>Prototype only. Do not use a real password.</T>
  </Screen>;
}
export function Home({ data, go, tab }) {
  return <Screen title={'Hello, ' + data.user}>
    <Pic n={0} ratio={4 / 3} label="Studio portrait illustration" />
    <T size={20} bold>Your moments, beautifully framed.</T>
    <Btn title="Book a shoot" onPress={() => tab('Packages')} />
    <Btn alt title="See the portfolio" onPress={() => go('Portfolio')} />
    <T size={20} bold>How it works</T>
    <Card><T>1. Choose a package</T><T>2. Pick a date and time</T><T>3. Get your photos online</T></Card>
  </Screen>;
}
export function Packages({ go }) {
  const [q, setQ] = useState(''), [cat, setCat] = useState('All');
  const list = PACKS.filter(p => (cat === 'All' || p.cat === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  return <Screen title="Packages">
    <Input label="Search packages" value={q} onChangeText={setQ} />
    <Row>{['All', 'Portrait', 'Wedding', 'Event', 'Product'].map(c => <Btn key={c} title={c} alt={c !== cat} onPress={() => setCat(c)} />)}</Row>
    <T muted>{list.length} {list.length === 1 ? 'package' : 'packages'}</T>
    {list.map(p => <Card key={p.id}><Pic n={p.pic} ratio={16 / 9} label={p.name} /><T bold>{p.name}</T><T muted>{rs(p.price)}</T><Btn title="View details" label={'View ' + p.name} onPress={() => go('Details', { id: p.id })} /></Card>)}
    {!list.length && <Card><T>No packages match.</T><Btn title="Clear filters" onPress={() => { setQ(''); setCat('All'); }} /></Card>}
  </Screen>;
}
export function Details({ params, go }) {
  const p = pack(params.id), [x, setX] = useState([]);
  return <Screen title={p.name}>
    <Pic n={p.pic} label={p.name} />
    <Card><T bold>What is included</T><T>{p.info}</T><T>Online delivery in 7 days</T></Card>
    <T bold>Optional add-ons</T>
    {Object.entries(ADDONS).map(([k, [name, cost]]) => <Btn key={k} alt={!x.includes(k)} title={(x.includes(k) ? '✓ ' : '+ ') + name + ', ' + rs(cost)} onPress={() => setX(toggle(x, k))} />)}
    <T size={22} bold>Total: {rs(total(p, x))}</T>
    <Btn title="Choose date and time" onPress={() => go('Booking', { id: p.id, extras: x })} />
  </Screen>;
}
export function Booking({ params, data, go }) {
  const p = pack(params.id);
  const [step, setStep] = useState(1), [date, setDate] = useState(''), [time, setTime] = useState(''), [studio, setStudio] = useState('The Daylight Room');
  const [name, setName] = useState(data.user), [email, setEmail] = useState(''), [phone, setPhone] = useState('');
  const nameOk = /^[A-Za-z .'-]{2,}$/.test(name), phoneOk = /^\+?\d{10,13}$/.test(phone.replace(/[ -]/g, ''));
  const studios = ['wedding', 'event'].includes(p.id) ? ['On location'] : ['The Daylight Room', 'The Garden Set', 'The Tabletop Lab'];
  const ready = step === 1 ? date && time : step === 2 ? true : nameOk && emailOk(email) && phoneOk;
  const next = () => step < 3 ? setStep(step + 1) : go('Checkout', { ...params, date, time, studio: studios.includes(studio) ? studio : studios[0], name, email, phone });
  return <Screen title={'Book ' + p.name}>
    <T muted>Step {step} of 3: {['Date and time', 'Studio', 'Your info'][step - 1]}</T>
    {step === 1 && <><Row>{days().map(d => <Btn key={d} title={d.slice(5)} label={'Date ' + d} alt={d !== date} off={TIMES.every(t => taken(data.bookings, d, t))} onPress={() => { setDate(d); setTime(''); }} />)}</Row>
      <T bold>Time (month-day above)</T><Row>{TIMES.map(t => <Btn key={t} title={t} alt={t !== time} off={!date || taken(data.bookings, date, t)} onPress={() => setTime(t)} />)}</Row></>}
    {step === 2 && studios.map((s, i) => <Btn key={s} title={s} alt={studios.includes(studio) ? s !== studio : i > 0} onPress={() => setStudio(s)} />)}
    {step === 3 && <><Input label="Full name" value={name} onChangeText={setName} error={name && !nameOk ? 'Use letters only' : ''} />
      <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" error={email && !emailOk(email) ? 'Enter an email like name@example.com' : ''} />
      <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" error={phone && !phoneOk ? 'Enter 10 to 13 digits' : ''} /></>}
    <Btn title={step < 3 ? 'Next' : 'Continue to payment'} off={!ready} onPress={next} />
    {step > 1 && <Btn alt title="Previous step" onPress={() => setStep(step - 1)} />}
  </Screen>;
}
export function Checkout({ params, data, set, reset, back, toast }) {
  const p = pack(params.id), [pay, setPay] = useState('Card');
  const confirm = () => { const b = { ...params, pay, ref: 'AF-' + String(Date.now()).slice(-6) }; set({ bookings: [...data.bookings, b] }); toast('Booking confirmed'); reset('Confirmation', b); };
  return <Screen title="Checkout">
    <Card><T bold>{p.name}</T><T>{params.studio}</T><T>{params.date} at {params.time}</T>{params.extras.map(k => <T key={k} muted>{ADDONS[k][0]}</T>)}<T size={22} bold>{rs(total(p, params.extras))}</T></Card>
    <T bold>Payment method (simulated)</T>
    {['Card', 'Bank Transfer', 'Pay at Studio'].map(m => <Btn key={m} title={(m === pay ? '● ' : '○ ') + m} alt={m !== pay} onPress={() => setPay(m)} />)}
    <Btn title="Confirm booking" onPress={confirm} />
    <Btn alt title="Back / Edit booking" onPress={back} />
  </Screen>;
}
export function Confirmation({ params, reset, tab }) {
  return <Screen title="Booking confirmed">
    <Card><T muted>Your booking ID</T><T size={28} bold>{params.ref}</T><T>{pack(params.id).name}</T><T>{params.date} at {params.time}, {params.pay}</T></Card>
    <Btn title="Go to My Bookings" onPress={() => tab('Bookings')} />
    <Btn alt title="Back to Home" onPress={() => reset('Home')} />
  </Screen>;
}
export function Bookings({ data, set, tab, toast, reset }) {
  const [ask, setAsk] = useState(null);
  return <Screen title="My Bookings">
    {!data.bookings.length && <Card><T>No bookings yet.</T><Btn title="Browse packages" onPress={() => tab('Packages')} /></Card>}
    {data.bookings.map(b => <Card key={b.ref}><T bold>{pack(b.id).name}</T><T>{b.date} at {b.time}</T><T muted>ID {b.ref}</T><Btn alt title="Cancel booking" onPress={() => setAsk(b.ref)} /></Card>)}
    <Btn alt title="Log out" onPress={() => { set({ user: null }); reset('Login'); }} />
    <Dialog open={!!ask} onClose={() => setAsk(null)}><T size={20} bold>Are you sure?</T><T>Booking {ask} will be cancelled.</T>
      <Btn title="Keep booking" onPress={() => setAsk(null)} /><Btn alt title="Yes, cancel it" onPress={() => { set({ bookings: data.bookings.filter(b => b.ref !== ask) }); setAsk(null); toast('Booking cancelled'); }} /></Dialog>
  </Screen>;
}
export function Gallery({ data, go, toast }) {
  const [only, setOnly] = useState(false);
  const all = [0, 1, 2, 3, 4, 5, 6, 7, 8], list = only ? all.filter(i => data.favs.includes(i)) : all;
  return <Screen title="Your photos">
    <Row><Btn title="All" alt={only} onPress={() => setOnly(false)} /><Btn title="Favorites" alt={!only} onPress={() => setOnly(true)} /></Row>
    <T bold>{data.favs.length} favorites selected</T>
    {!list.length && <T muted>No favorites yet. Open a photo and tap Favorite.</T>}
    <Row>{list.map(i => <Pressable key={i} accessibilityRole="button" accessibilityLabel={'Open photo ' + (i + 1)} onPress={() => go('Viewer', { i })} style={{ width: '48%' }}><Pic n={i} ratio={1} />{data.favs.includes(i) && <T>♥ Favorite</T>}</Pressable>)}</Row>
    <Btn title="Download all" onPress={() => toast('Demo download complete. No files saved.')} />
  </Screen>;
}
export function Viewer({ params, data, set, toast }) {
  const [i, setI] = useState(params.i), [open, setOpen] = useState(false), [note, setNote] = useState('');
  const fav = data.favs.includes(i);
  return <Screen title={'AF_Photo_00' + (i + 1) + '.jpg'}>
    <Pic n={i} ratio={4 / 5} />
    <Row><Btn alt title="‹ Previous" label="Previous photo" onPress={() => setI((i + 8) % 9)} /><Btn alt title="Next ›" label="Next photo" onPress={() => setI((i + 1) % 9)} /></Row>
    <Btn title={fav ? '♥ Favorited' : '♡ Favorite'} onPress={() => { set({ favs: toggle(data.favs, i) }); toast(fav ? 'Removed from favorites' : 'Added to favorites'); }} />
    <Btn alt title="Download" onPress={() => toast('Demo download done. No file saved.')} />
    <Btn alt title="Request retouch" onPress={() => { setNote(data.notes[i] || ''); setOpen(true); }} />
    {data.notes[i] ? <T muted>Your note: {data.notes[i]}</T> : null}
    <Dialog open={open} onClose={() => setOpen(false)}><Input label="Note for the photographer" value={note} onChangeText={setNote} multiline />
      <Btn title="Send request" off={!note.trim()} onPress={() => { set({ notes: { ...data.notes, [i]: note.trim() } }); setOpen(false); toast('Retouch request saved'); }} /><Btn alt title="Close" onPress={() => setOpen(false)} /></Dialog>
  </Screen>;
}
export function Portfolio({ go }) {
  const [c, setC] = useState('All'), list = PACKS.filter(p => c === 'All' || p.cat === c);
  return <Screen title="Portfolio">
    <Row>{['All', 'Portrait', 'Wedding', 'Event', 'Product'].map(x => <Btn key={x} title={x} alt={x !== c} onPress={() => setC(x)} />)}</Row>
    <T muted>{list.length} {list.length === 1 ? 'item' : 'items'}</T>
    {list.map(p => <Card key={p.id}><Pic n={p.pic} label={p.cat + ' sample'} /><T bold>{p.cat}</T><Btn alt title="Book a similar shoot" onPress={() => go('Details', { id: p.id })} /></Card>)}
  </Screen>;
}
export function Support() {
  const [open, setOpen] = useState(-1), [msg, setMsg] = useState(''), [sent, setSent] = useState(false);
  const faq = [['How do I cancel?', 'Open Bookings and choose Cancel booking.'], ['How do I reschedule?', 'Cancel the booking, then book a new time.'], ['When do I get photos?', 'Within 7 days, or 2 days with express delivery.'], ['Is payment real?', 'No. This is a prototype.']];
  return <Screen title="Support and FAQ">
    {faq.map(([q, a], i) => <View key={q}><Btn alt title={(open === i ? '▾ ' : '▸ ') + q} onPress={() => setOpen(open === i ? -1 : i)} />{open === i && <T>{a}</T>}</View>)}
    <Input label="Message" value={msg} onChangeText={v => { setMsg(v); setSent(false); }} multiline />
    <Btn title="Send message" off={!msg.trim()} onPress={() => { setMsg(''); setSent(true); }} />
    {sent && <T bold>Message sent! (demo, not delivered)</T>}
  </Screen>;
}

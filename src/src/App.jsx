import { useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from './auth.js'
import {
  Activity, AtSign, Bell, Check, ChevronDown, ChevronRight, CircleHelp,
  Compass, Download, FileImage, Gift, Hash, Headphones, Inbox, Menu,
  MessageCircle, Mic, MoreHorizontal, Plus, Search, Send, Settings,
  Smile, Sticker, Users, Volume2, VolumeX, X, LogOut, Eye, EyeOff
} from 'lucide-react'

const initialMessages = [
  { id: 1, user: 'Nova', handle: 'nova.exe', avatar: 'N', color: '#e7a2ff', time: 'Today at 10:42 AM', text: 'Good morning, everyone! 🌌 Anyone working on something cool today?', reactions: [{ emoji: '👋', count: 3 }, { emoji: '✨', count: 2 }] },
  { id: 2, user: 'Pixel', handle: 'pixelperfect', avatar: 'P', color: '#79c7ff', time: 'Today at 10:44 AM', text: 'I have been polishing the new landing page. The gradients are finally behaving lol', reactions: [{ emoji: '🔥', count: 4 }, { emoji: '💯', count: 1 }] },
  { id: 3, user: 'Orion', handle: 'orion_dev', avatar: 'O', color: '#8fe0b0', time: 'Today at 10:46 AM', text: 'That sounds clean. Drop a preview when you get a chance!', reactions: [{ emoji: '👀', count: 2 }] },
  { id: 4, user: 'Nova', handle: 'nova.exe', avatar: 'N', color: '#e7a2ff', time: 'Today at 10:48 AM', text: 'Also — welcome to Galaxy Chat. Make yourself at home. 🚀', reactions: [{ emoji: '🚀', count: 5 }, { emoji: '💜', count: 3 }] },
]
const members = [
  { name: 'Nova', tag: 'Community lead', avatar: 'N', color: '#e7a2ff', status: 'online' },
  { name: 'Pixel', tag: 'building things', avatar: 'P', color: '#79c7ff', status: 'online' },
  { name: 'Orion', tag: '🌙 night owl', avatar: 'O', color: '#8fe0b0', status: 'online' },
  { name: 'Luna', tag: 'probably drawing', avatar: 'L', color: '#ffb98e', status: 'online' },
  { name: 'Echo', tag: 'offline', avatar: 'E', color: '#d3a8ff', status: 'offline' },
  { name: 'Atlas', tag: 'away for a bit', avatar: 'A', color: '#f1d477', status: 'offline' },
]
const servers = [
  { name: 'Galaxy HQ', icon: '✦', color: 'from-indigo-500 to-violet-500' },
  { name: 'Dev Den', icon: '⌘', color: 'from-sky-500 to-cyan-400' },
  { name: 'Design Lab', icon: '✿', color: 'from-pink-500 to-orange-400' },
  { name: 'Game Night', icon: '🎮', color: 'from-emerald-500 to-teal-400' },
]

function Avatar({ user, size = 'md', online = false }) {
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-9 w-9 text-sm', lg: 'h-10 w-10 text-sm' }
  return <div className={`avatar ${sizes[size]}`} style={{ background: user.color }}>{user.avatar}<span className={`status-dot ${online ? 'is-online' : ''}`} /></div>
}

function ChatApp({ user, onSignOut }) {
  const [activeServer, setActiveServer] = useState(0)
  const [activeChannel, setActiveChannel] = useState('general')
  const [messages, setMessages] = useState(initialMessages)
  const [draft, setDraft] = useState('')
  const [showMembers, setShowMembers] = useState(true)
  const [showMobileSidebar, setShowMobileSidebar] = useState(false)
  const [activeTab, setActiveTab] = useState('chat')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('Online')
  const [showStatus, setShowStatus] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [newChannel, setNewChannel] = useState('')
  const [channels, setChannels] = useState(['general', 'introductions', 'showcase', 'help-and-feedback'])
  const filteredMessages = useMemo(() => messages.filter(m => !search || m.text.toLowerCase().includes(search.toLowerCase()) || m.user.toLowerCase().includes(search.toLowerCase())), [messages, search])

  function sendMessage(e) {
    e?.preventDefault()
    if (!draft.trim()) return
    setMessages(prev => [...prev, { id: Date.now(), user: 'You', handle: 'you', avatar: 'Y', color: '#5865f2', time: 'Just now', text: draft.trim(), reactions: [] }])
    setDraft('')
  }
  function addChannel(e) {
    e.preventDefault()
    const name = newChannel.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    if (name && !channels.includes(name)) { setChannels([...channels, name]); setActiveChannel(name); setNewChannel(''); setShowCreate(false); setNotice(`Created #${name}`) }
  }
  function react(id, emoji) {
    setMessages(prev => prev.map(m => m.id !== id ? m : ({ ...m, reactions: m.reactions.some(r => r.emoji === emoji) ? m.reactions.map(r => r.emoji === emoji ? { ...r, count: r.count + 1 } : r) : [...m.reactions, { emoji, count: 1 }] })))
  }

  return (
    <div className="app-shell">
      <aside className="server-rail">
        <button className="rail-icon dm-icon active" title="Galaxy Chat" onClick={() => setActiveTab('dm')}><img src="/galaxy-chat-logo.png" alt="Galaxy Chat mascot" /></button>
        <div className="rail-divider" />
        {servers.map((s, i) => <button key={s.name} title={s.name} onClick={() => { setActiveServer(i); setActiveTab('chat') }} className={`server-icon ${activeServer === i && activeTab === 'chat' ? 'selected' : ''} bg-gradient-to-br ${s.color}`}><span>{s.icon}</span>{activeServer === i && <i />}</button>)}
        <button className="rail-icon add-server" title="Add a server" onClick={() => setNotice('Server creation will be connected to the backend in the next phase.')}><Plus size={23} /></button>
        <button className="rail-icon explore" title="Explore servers" onClick={() => setNotice('Explore servers is coming soon.')}><Compass size={21} /></button>
      </aside>

      <aside className={`channel-sidebar ${showMobileSidebar ? 'mobile-open' : ''}`}>
        <button className="server-header" onClick={() => setNotice('Workspace settings are coming soon.')}>
          <span className="brand-lockup"><img src="/galaxy-chat-logo.png" alt=""/><span>{activeTab === 'dm' ? 'Your Orbit' : servers[activeServer].name}<small>GALAXY CHAT</small></span></span><ChevronDown size={17} />
        </button>
        {activeTab === 'dm' ? (
          <div className="dm-list">
            <div className="side-label">DIRECT MESSAGES</div>
            {members.slice(0, 5).map(m => <button key={m.name} className="dm-person" onClick={() => { setNotice(`Opened a preview DM with ${m.name}`); setActiveTab('dm') }}><Avatar user={m} online={m.status === 'online'} />{m.name}</button>)}
            <button className="invite-button" onClick={() => setNotice('Invite link generation will be enabled with the backend.')}> <Plus size={16}/> Add friends</button>
          </div>
        ) : (
          <div className="channel-content">
            <div className="channel-category"><span><ChevronDown size={13}/> CONVERSATION ROOMS</span><button onClick={() => setShowCreate(true)} title="Create channel"><Plus size={16}/></button></div>
            {channels.map(c => <button key={c} className={`channel-link ${activeChannel === c ? 'channel-active' : ''}`} onClick={() => { setActiveChannel(c); setShowMobileSidebar(false) }}><Hash size={18}/><span>{c}</span>{activeChannel === c && <MoreHorizontal size={17} className="channel-more"/>}</button>)}
            <div className="channel-category voice-category"><span><ChevronDown size={13}/> HANGOUT SPACES</span><button onClick={() => setNotice('Voice channels will be added in a later phase.')}><Plus size={16}/></button></div>
            <button className="channel-link voice-link" onClick={() => setNotice('Voice chat is not connected in this preview.')}><Volume2 size={17}/><span>Chill Zone</span></button>
            <button className="channel-link voice-link" onClick={() => setNotice('Voice chat is not connected in this preview.')}><Volume2 size={17}/><span>Gaming</span></button>
          </div>
        )}
        <div className="profile-bar">
          <div className="profile-main"><div className="profile-avatar">Y<span className="status-dot is-online"/></div><div className="profile-copy"><strong>{user?.user_metadata?.username || user?.email?.split('@')[0] || 'You'}</strong><small>{status}</small></div><button title="Change status" onClick={() => setShowStatus(!showStatus)}><Activity size={17}/></button></div>
          <div className="profile-actions"><button title="Mute" onClick={() => setNotice('Microphone muted (preview only).')}><Mic size={17}/></button><button title="Deafen" onClick={() => setNotice('Audio output toggled (preview only).')}><Headphones size={18}/></button><button title="Sign out" onClick={onSignOut}><LogOut size={18}/></button></div>
          {showStatus && <div className="status-menu">{['Online', 'Idle', 'Do Not Disturb', 'Invisible'].map(s => <button key={s} onClick={() => { setStatus(s); setShowStatus(false) }}><span className={`status-dot ${s === 'Online' ? 'is-online' : s === 'Idle' ? 'is-idle' : s === 'Do Not Disturb' ? 'is-dnd' : ''}`}/>{s}</button>)}</div>}
        </div>
      </aside>

      <main className="chat-panel">
        <header className="chat-header">
          <button className="mobile-menu" onClick={() => setShowMobileSidebar(!showMobileSidebar)}><Menu size={20}/></button>
          <Hash size={21} className="header-hash"/><strong>{activeTab === 'dm' ? 'Direct Messages' : activeChannel}</strong>
          <div className="header-topic">A place for ideas, updates, and good conversations.</div>
          <div className="header-tools">
            <button title="Notifications" onClick={() => setNotice('You are all caught up!')}><Bell size={19}/></button>
            <button title="Toggle members" onClick={() => setShowMembers(!showMembers)}><Users size={20}/></button>
            <div className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search"/></div>
            <button title="Inbox" onClick={() => setNotice('Your inbox is clear.')}><Inbox size={19}/></button>
            <button title="Help" onClick={() => setNotice('Welcome to the Galaxy Chat preview!')}><CircleHelp size={19}/></button>
          </div>
        </header>
        <div className="message-list">
          <div className="welcome-block">
            <div className="welcome-orb"><img src="/galaxy-chat-logo.png" alt="Galaxy Chat mascot" /></div>
            <h1>You’ve landed in <span>#{activeChannel}</span></h1>
            <p>A fresh little corner of the universe, ready for your next conversation.</p>
            <span className="welcome-sub">Drop a thought, share something cool, or just say hello.</span>
          </div>
          {filteredMessages.map((m, i) => {
            const prev = filteredMessages[i - 1]
            const grouped = prev && prev.user === m.user
            return <article className={`message ${grouped ? 'grouped' : ''}`} key={m.id}>
              {!grouped ? <Avatar user={m} size="lg"/> : <div className="message-gutter">{m.time === 'Just now' ? 'now' : ''}</div>}
              <div className="message-body">
                {!grouped && <div className="message-meta"><strong>{m.user}</strong><span className="handle">@{m.handle}</span><time>{m.time}</time></div>}
                <p>{m.text}</p>
                <div className="reactions">{m.reactions.map(r => <button key={r.emoji} onClick={() => react(m.id, r.emoji)}>{r.emoji}<span>{r.count}</span></button>)}<button className="add-reaction" onClick={() => react(m.id, '💜')}><Smile size={14}/></button></div>
              </div>
              <div className="message-hover"><button title="Add reaction" onClick={() => react(m.id, '✨')}><Smile size={16}/></button><button title="More actions" onClick={() => setNotice('Message actions (edit/delete) will be enabled with accounts.') }><MoreHorizontal size={17}/></button></div>
            </article>
          })}
          {filteredMessages.length === 0 && <div className="empty-search">No messages match “{search}”.</div>}
        </div>
        <form className="composer" onSubmit={sendMessage}>
          <button type="button" className="composer-add" title="Add attachment" onClick={() => setNotice('File attachments will be enabled with storage.') }><Plus size={21}/></button>
          <input value={draft} onChange={e => setDraft(e.target.value)} placeholder={`Send a message to #${activeChannel}`} aria-label="Message input"/>
          <button type="button" title="Gift" onClick={() => setNotice('Nitro gifts are not part of this preview.')}><Gift size={19}/></button>
          <button type="button" title="GIF" onClick={() => setNotice('GIF picker will be added later.')}><Sticker size={19}/></button>
          <button type="button" title="Emoji" onClick={() => setDraft(d => d + ' ✨')}><Smile size={19}/></button>
          <button type="submit" className="send-button" title="Send message" disabled={!draft.trim()}><Send size={18}/></button>
        </form>
      </main>

      {showMembers && <aside className="member-sidebar">
        <div className="member-heading">IN THIS ORBIT — {members.length}</div>
        <div className="role-heading"><span className="role-dot online-dot"/> AROUND — {members.filter(m => m.status === 'online').length}</div>
        {members.filter(m => m.status === 'online').map(m => <button key={m.name} className="member-row" onClick={() => setNotice(`Profile preview: ${m.name} · ${m.tag}`)}><Avatar user={m} online/><span className="member-info"><strong>{m.name}</strong><small>{m.tag}</small></span></button>)}
        <div className="role-heading offline-heading"><span className="role-dot"/> AWAY — {members.filter(m => m.status === 'offline').length}</div>
        {members.filter(m => m.status === 'offline').map(m => <button key={m.name} className="member-row offline-member" onClick={() => setNotice(`Profile preview: ${m.name}`)}><Avatar user={m}/><span className="member-info"><strong>{m.name}</strong><small>{m.tag}</small></span></button>)}
      </aside>}

      {notice && <div className="toast"><span>{notice}</span><button onClick={() => setNotice('')}><X size={15}/></button></div>}
      {showCreate && <div className="modal-backdrop" onClick={() => setShowCreate(false)}><form className="modal" onSubmit={addChannel} onClick={e => e.stopPropagation()}><button type="button" className="modal-close" onClick={() => setShowCreate(false)}><X size={18}/></button><h2>Create a channel</h2><p>Give your new text channel a name.</p><label>CHANNEL NAME</label><div className="channel-input"><Hash size={18}/><input autoFocus value={newChannel} onChange={e => setNewChannel(e.target.value)} placeholder="new-channel"/></div><div className="modal-actions"><button type="button" onClick={() => setShowCreate(false)}>Cancel</button><button type="submit" className="primary" disabled={!newChannel.trim()}>Create Channel</button></div></form></div>}
    </div>
  )
}

function AuthScreen() {
  const [mode, setMode] = useState('signup')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!supabase) return
    if (mode === 'signup' && !/^[a-zA-Z0-9_]{3,20}$/.test(username.trim())) {
      setError('Usernames must be 3–20 characters and use only letters, numbers, or underscores.')
      return
    }
    if (password.length < 8 && mode !== 'forgot') {
      setError('Your password must be at least 8 characters long.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { username: username.trim(), display_name: username.trim() },
            emailRedirectTo: window.location.origin,
          },
        })
        if (error) throw error
        if (data.session) setMessage('Your account is ready. Welcome to Galaxy Chat!')
        else setMessage('Check your email for a confirmation link. Confirm your address before signing in.')
      } else if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/?reset-password=true`,
        })
        if (error) throw error
        setMessage('If an account exists for that email, a password reset link is on its way.')
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const title = mode === 'signup' ? 'Find your place in the universe.' : mode === 'login' ? 'Welcome back.' : 'Reset your password.'
  return <main className="auth-page">
    <section className="auth-card">
      <div className="auth-brand"><img src="/galaxy-chat-logo.png" alt="Galaxy Chat mascot"/><span>GALAXY CHAT</span></div>
      <div className="auth-heading"><p className="auth-eyebrow">YOUR PEOPLE. YOUR ORBIT.</p><h1>{title}</h1><p>{mode === 'signup' ? 'Create an account and join the conversation.' : mode === 'login' ? 'Sign in and pick up where you left off.' : 'Enter your email and we’ll send you a secure reset link.'}</p></div>
      <form className="auth-form" onSubmit={submit}>
        {mode === 'signup' && <label>Username<input autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} placeholder="Choose a username" maxLength={20} required/></label>}
        <label>Email address<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required/></label>
        {mode !== 'forgot' && <label>Password<div className="auth-password"><input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} required/><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>}
        {mode === 'login' && <button type="button" className="auth-forgot" onClick={() => { setMode('forgot'); setError(''); setMessage('') }}>Forgot password?</button>}
        {error && <div className="auth-alert error">{error}</div>}
        {message && <div className="auth-alert success">{message}</div>}
        <button className="auth-submit" type="submit" disabled={busy || !isSupabaseConfigured}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : mode === 'login' ? 'Sign in' : 'Send reset link'}</button>
      </form>
      <div className="auth-switch">{mode === 'signup' ? <>Already have an account? <button onClick={() => { setMode('login'); setError(''); setMessage('') }}>Sign in</button></> : mode === 'login' ? <>New to Galaxy Chat? <button onClick={() => { setMode('signup'); setError(''); setMessage('') }}>Create account</button></> : <button onClick={() => { setMode('login'); setError(''); setMessage('') }}>Back to sign in</button>}</div>
      <div className="auth-footnote">By continuing, you agree to use Galaxy Chat respectfully.</div>
    </section>
  </main>
}

function PasswordUpdateScreen() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  async function updatePassword(e) {
    e.preventDefault(); setError('')
    if (password.length < 8) return setError('Use at least 8 characters for your new password.')
    if (password !== confirm) return setError('The passwords do not match.')
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) setError(error.message)
    else { setDone(true); window.history.replaceState({}, '', window.location.pathname) }
  }
  return <main className="auth-page"><section className="auth-card"><div className="auth-brand"><img src="/galaxy-chat-logo.png" alt="Galaxy Chat mascot"/><span>GALAXY CHAT</span></div><div className="auth-heading"><h1>Choose a new password.</h1><p>Make it at least 8 characters long.</p></div>{done ? <div className="auth-alert success">Password updated. You can continue using Galaxy Chat.</div> : <form className="auth-form" onSubmit={updatePassword}><label>New password<input type="password" autoComplete="new-password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required/></label><label>Confirm new password<input type="password" autoComplete="new-password" minLength={8} value={confirm} onChange={e=>setConfirm(e.target.value)} required/></label>{error && <div className="auth-alert error">{error}</div>}<button className="auth-submit" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></form>}</section></main>
}

function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => listener.subscription.unsubscribe()
  }, [])

  if (!isSupabaseConfigured) return <main className="auth-page"><section className="auth-card setup-card"><div className="auth-brand"><img src="/galaxy-chat-logo.png" alt="Galaxy Chat mascot"/><span>GALAXY CHAT</span></div><h1>Connect your galaxy.</h1><p>Authentication is ready in the app, but your Supabase project details have not been added yet.</p><ol><li>Create a Supabase project.</li><li>Run <code>supabase/schema.sql</code> in its SQL Editor.</li><li>Copy <code>.env.example</code> to <code>.env</code> and add your Project URL and anon key.</li><li>Enable email signups and configure your site's redirect URLs in Supabase Auth.</li></ol><p className="setup-note">Your Supabase anon key is designed for browser use with Row Level Security enabled. Never add a service-role key here.</p></section></main>
  if (loading) return <main className="auth-page"><div className="auth-loading">Opening your orbit…</div></main>
  const isPasswordRecovery = new URLSearchParams(window.location.search).get('reset-password') === 'true'
  if (isPasswordRecovery && session) return <PasswordUpdateScreen/>
  return session ? <ChatApp user={session.user} onSignOut={() => supabase.auth.signOut()}/> : <AuthScreen/>
}

export default App

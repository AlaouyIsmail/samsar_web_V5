import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router'

import { useAuth } from '../context/AuthContext'
import { api, formatPrice, formatDate } from '../../lib/api'
import {
  LayoutDashboard, Home, Plus, Eye, Heart, Bookmark,
  MessageCircle, Bell, FileText, User, TrendingUp,
  AlertCircle, CheckCircle2, Trash2, X, Upload,
  MapPin, ChevronRight, ArrowUpRight, Zap, LogOut,
  BarChart2, Menu, Camera, Building2, Wifi, Award
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'

function LocationMarker({ form, setForm }: any) {
  const map = useMap()
  
  useEffect(() => {
    if (form.lat && form.lng) {
      map.flyTo([+form.lat, +form.lng], map.getZoom())
    }
  }, [form.lat, form.lng, map])

  useMapEvents({
    click(e: any) {
      setForm({ ...form, lat: e.latlng.lat.toFixed(6), lng: e.latlng.lng.toFixed(6) })
    },
  })
  return form.lat && form.lng ? <Marker position={[+form.lat, +form.lng]} /> : null
}

type Tab = 'overview' | 'properties' | 'contracts' | 'notifications' | 'profile'

const CITIES = ['Casablanca', 'Marrakech', 'Rabat', 'Tanger', 'Fès', 'Agadir', 'Meknès', 'Oujda']
const PTYPES = ['apartment', 'villa', 'riad', 'land', 'commercial']
const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']

const PIE_COLORS = ['#6C63FF', '#06D6A0', '#FFB800']
const ACCENT = '#6C63FF'

export function AgentDashboard() {
  const { user, agent, logout, refreshAgent } = useAuth()
  const location = useLocation()

  const tabFromPath = useMemo(() => {
    const path = location.pathname
    const suffix = path.replace('/agent/dashboard', '')

    if (suffix === '' || suffix === '/') return 'overview' as Tab
    if (suffix.startsWith('/properties')) return 'properties' as Tab
    if (suffix.startsWith('/contracts')) return 'contracts' as Tab
    if (suffix.startsWith('/notifications')) return 'notifications' as Tab
    if (suffix.startsWith('/profile')) return 'profile' as Tab

    return 'overview' as Tab
  }, [location.pathname])

  const [tab, setTab] = useState<Tab>(tabFromPath)

  useEffect(() => {
    setTab(tabFromPath)
  }, [tabFromPath])

  const [data, setData] = useState<any>(null)
  const [contracts, setContracts] = useState<any[]>([])
  const [notifs, setNotifs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddProp, setShowAddProp] = useState(false)
  const [showAddContract, setShowAddContract] = useState(false)
  const [propForm, setPropForm] = useState<any>({
    title: '', description: '', price: '', city: 'Casablanca',
    district: '', type: 'SALE', propertyType: 'apartment',
    surface: '', rooms: '', bathrooms: '', lat: '', lng: '', images: []
  })
  const [cForm, setCForm] = useState({ type: 'sale', clientName: '', clientPhone: '', propertyId: '', price: '' })
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [profileForm, setProfileForm] = useState<any>({})
  const [profileLoading, setProfileLoading] = useState(false)
  const [imgUploading, setImgUploading] = useState(false)
  const [profileImgUploading, setProfileImgUploading] = useState(false)
  const [profileImgError, setProfileImgError] = useState('')
  const [mapSearchQuery, setMapSearchQuery] = useState('')
  const [isLocating, setIsLocating] = useState(false)
  
  const handleMapSearch = async () => {
    if (!mapSearchQuery) return
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(mapSearchQuery)}`)
      const data = await res.json()
      if (data && data.length > 0) {
        setPropForm((f: any) => ({ ...f, lat: data[0].lat, lng: data[0].lon }))
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("La géolocalisation n'est pas supportée par votre navigateur.")
      return
    }
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        setPropForm((f: any) => ({ ...f, lat: latitude.toFixed(6), lng: longitude.toFixed(6) }))
        setIsLocating(false)
      },
      (error) => {
        console.error(error)
        alert("Impossible de récupérer votre position.")
        setIsLocating(false)
      }
    )
  }
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth > 768;
    }
    return true;
  });

  useEffect(() => { loadAll() }, [])
  useEffect(() => {
    if (agent) {
      setProfileForm({
        name: agent.name || '',
        phone: agent.phone || '',
        city: agent.city || '',
        bio: agent.bio || '',
        photo: agent.photo || '',
      })
    }
  }, [agent])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [d, c, n] = await Promise.all([api.agentDashboard(), api.getContracts(), api.agentNotifications()])
      setData(d); setContracts(c); setNotifs(n)
    } catch { }
    setLoading(false)
  }

  const handleAddProp = async (e: any) => {
    e.preventDefault(); setFormError(''); setFormLoading(true)
    try {
      await api.createProperty({
        ...propForm,
        price: +propForm.price, surface: +propForm.surface || undefined,
        rooms: +propForm.rooms || undefined, bathrooms: +propForm.bathrooms || undefined,
        lat: +propForm.lat || undefined, lng: +propForm.lng || undefined
      })
      setShowAddProp(false)
      setPropForm({ title: '', description: '', price: '', city: 'Casablanca', district: '', type: 'SALE', propertyType: 'apartment', surface: '', rooms: '', bathrooms: '', lat: '', lng: '', images: [] })
      await loadAll()
    } catch (err: any) { setFormError(err.message) }
    setFormLoading(false)
  }

  const handleDeleteProp = async (id: number) => {
    if (!confirm('Voulez-vous vraiment supprimer cette annonce ?')) return
    try { await api.deleteProperty(id); await loadAll() } catch { }
  }

  const handleAddContract = async (e: any) => {
    e.preventDefault(); setFormError(''); setFormLoading(true)
    try {
      await api.createContract({ ...cForm, price: +cForm.price || undefined, propertyId: +cForm.propertyId || undefined })
      setShowAddContract(false)
      setCForm({ type: 'sale', clientName: '', clientPhone: '', propertyId: '', price: '' })
      const c = await api.getContracts(); setContracts(c)
    } catch (err: any) { setFormError(err.message) }
    setFormLoading(false)
  }

  const handleSignContract = async (id: number) => {
    try { await api.signContract(id); const c = await api.getContracts(); setContracts(c) } catch { }
  }

  const handleReadAll = async () => {
    try { await api.readAllNotifications(); const n = await api.agentNotifications(); setNotifs(n) } catch { }
  }

  const handleProfileSave = async (e: any) => {
    e.preventDefault()
    setProfileLoading(true)
    setProfileImgError('')
    try {
      await api.updateAgentProfile({
        name: profileForm.name || undefined,
        phone: profileForm.phone || undefined,
        city: profileForm.city || undefined,
        bio: profileForm.bio || undefined,
        photo: profileForm.photo || undefined,
      })
      await refreshAgent()
    } catch (err: any) {
      setProfileImgError(err?.message || 'Erreur lors de la sauvegarde')
    }
    setProfileLoading(false)
  }

  const handleImgUpload = async (e: any) => {
    const file = e.target.files[0]; if (!file) return
    setImgUploading(true)
    try {
      const url = await api.uploadImage(file)
      setPropForm((f: any) => ({ ...f, images: [...f.images, url] }))
    } catch { }
    setImgUploading(false)
  }

  // ✅ FIX: Sauvegarde immédiatement la photo côté serveur après upload
  const handleProfileImgUpload = async (e: any) => {
    const file = e.target.files?.[0]
    if (!file) return
    setProfileImgError('')
    setProfileImgUploading(true)
    try {
      const url = await api.uploadImage(file)
      // 1. Persiste d'abord sur le serveur
      await api.updateAgentProfile({ photo: url })
      // 2. Met à jour l'état local
      setProfileForm((f: any) => ({ ...f, photo: url }))
      // 3. Rafraîchit l'agent depuis le serveur
      await refreshAgent()
    } catch (err: any) {
      setProfileImgError(err?.message || 'Échec du téléversement')
      console.error('Profile image upload failed:', err)
    }
    setProfileImgUploading(false)
  }

  const unread = notifs.filter(n => !n.isRead).length
  const stats = data?.stats || {}
  const properties: any[] = Array.isArray(data?.properties) ? data.properties.filter(Boolean) : []


  const currentMonth = new Date().getMonth()
  const barData = MONTHS.map((m, i) => ({
    month: m,
    vues: i === currentMonth ? (stats.totalViews || 0) : 0,
  }))

  const pieData = [
    { name: 'Appartements', value: properties.filter(p => p.propertyType === 'apartment').length },
    { name: 'Villas', value: properties.filter(p => p.propertyType === 'villa').length },
    { name: 'Autres', value: properties.filter(p => !['apartment', 'villa'].includes(p.propertyType)).length },
  ]

  const TABS: { id: Tab; label: string; icon: any }[] = [
    { id: 'overview', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'properties', label: 'Mes annonces', icon: Home },
    { id: 'contracts', label: 'Contrats', icon: FileText },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'Mon profil', icon: User },
  ]

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#F7F8FC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        <div style={{
          width: 52, height: 52,
          border: '3px solid #E8E6FF',
          borderTopColor: ACCENT,
          borderRadius: '50%',
          animation: 'spin 0.7s linear infinite'
        }} />
        <p style={{ color: '#9CA3AF', fontSize: 14, fontFamily: 'Sora, sans-serif', fontWeight: 500 }}>Chargement de votre espace…</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  /* ─── SHARED STYLES ─── */
  const card: React.CSSProperties = {
    background: '#fff',
    borderRadius: 16,
    border: '1px solid #F0F0F5',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    padding: '24px',
  }

  const inp: React.CSSProperties = {
    width: '100%', height: 42,
    border: '1.5px solid #E8E8F0',
    borderRadius: 10, padding: '0 14px',
    fontSize: 14, fontFamily: 'Sora, sans-serif',
    outline: 'none', boxSizing: 'border-box',
    background: '#FAFAFA', color: '#1A1A2E',
    transition: 'border-color 0.15s',
  }

  const lbl: React.CSSProperties = {
    display: 'block', fontSize: 12,
    fontWeight: 600, color: '#6B7280',
    marginBottom: 6, fontFamily: 'Sora, sans-serif',
    textTransform: 'uppercase', letterSpacing: 0.6,
  }

  const btnP: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', gap: 7,
    padding: '10px 22px',
    background: ACCENT, color: '#fff',
    border: 'none', borderRadius: 10,
    fontSize: 13, fontWeight: 700,
    fontFamily: 'Sora, sans-serif', cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(108,99,255,0.3)',
    transition: 'all 0.18s',
  }

  const btnS: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', gap: 7,
    padding: '10px 22px',
    background: '#fff', color: '#374151',
    border: '1.5px solid #E8E8F0', borderRadius: 10,
    fontSize: 13, fontWeight: 600,
    fontFamily: 'Sora, sans-serif', cursor: 'pointer',
    transition: 'all 0.18s',
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F7F8FC', fontFamily: 'Sora, sans-serif' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #D1D5DB; border-radius: 99px; }
        .nav-item:hover { background: rgba(108,99,255,0.08) !important; color: #6C63FF !important; }
        .stat-card { transition: transform 0.2s, box-shadow 0.2s; }
        .stat-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.09) !important; }
        .prop-card { transition: all 0.2s; }
        .prop-card:hover { box-shadow: 0 6px 20px rgba(0,0,0,0.09) !important; transform: translateY(-2px); }
        .btn-p:hover { background: #5B54E8 !important; box-shadow: 0 6px 18px rgba(108,99,255,0.4) !important; }
        .btn-s:hover { background: #F9F9FF !important; border-color: #6C63FF !important; color: #6C63FF !important; }
        .del-btn:hover { background: #FFF0F0 !important; border-color: #FCA5A5 !important; }
        input:focus, select:focus, textarea:focus { border-color: #6C63FF !important; background: #fff !important; box-shadow: 0 0 0 3px rgba(108,99,255,0.1); }
        /* ANIMATION FOR DESKTOP SIDEBAR */
        .sidebar { transition: margin-left 0.3s cubic-bezier(0.4,0,0.2,1), transform 0.3s cubic-bezier(0.4,0,0.2,1); }
        .sidebar.desktop-closed { margin-left: -256px; }
        @media (max-width: 768px) {
          .sidebar.desktop-closed { margin-left: 0; } /* Reset desktop margin */
          .sidebar { transform: translateX(-100%); position: fixed !important; z-index: 100; height: 100vh; }
          .sidebar.open { transform: translateX(0); }
          .main-content { margin-left: 0 !important; }
          .charts-grid { grid-template-columns: 1fr !important; }
          .stats-grid { grid-template-columns: 1fr 1fr !important; }
          .form-grid-2 { grid-template-columns: 1fr !important; }
          .form-grid-3 { grid-template-columns: 1fr !important; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; margin-top: 8px; } to { opacity: 1; margin-top: 0; } }
        .fade-in { animation: fadeIn 0.3s ease forwards; }
      `}</style>

      {/* Overlay mobile */}
      <div
        className="overlay"
        onClick={() => setSidebarOpen(false)}
        style={{
          display: 'none', position: 'fixed', inset: 0,
          background: 'rgba(15,12,41,0.55)', zIndex: 99,
          backdropFilter: 'blur(2px)',
        }}
      />

      {/* ── SIDEBAR ── */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'desktop-closed'}`} style={{
        width: 256, minHeight: '100vh',
        background: 'linear-gradient(180deg, #0F0C29 0%, #1A1740 100%)',
        display: 'flex', flexDirection: 'column',
        position: 'sticky', top: 0, alignSelf: 'flex-start', flexShrink: 0,
        borderRight: '1px solid rgba(255,255,255,0.04)',
      }}>
        {/* Logo */}
        <div style={{ padding: '28px 24px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40,
              background: 'linear-gradient(135deg, #6C63FF, #06D6A0)',
              borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(108,99,255,0.4)',
            }}>
              <Building2 size={20} color="#fff" />
            </div>
            <div>
              <p style={{ color: '#fff', fontWeight: 800, fontSize: 16, margin: 0, letterSpacing: -0.3 }}>SAMSAR</p>
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, margin: 0, fontWeight: 500 }}>Espace Agent</p>
            </div>
          </div>
        </div>

        {/* Agent mini-profile */}
        <div style={{ margin: '16px 16px 0', background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: '50%',
              background: 'linear-gradient(135deg, #FFB800, #FF6B6B)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: 15, color: '#fff', flexShrink: 0,
              overflow: 'hidden',
            }}>
              {agent?.photo
                ? <img src={agent.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : agent?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ color: '#fff', fontWeight: 700, fontSize: 13, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {agent?.name?.split(' ')[0] || 'Agent'}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: agent?.planActive ? '#06D6A0' : '#FF6B6B' }} />
                <p style={{ color: agent?.planActive ? '#06D6A0' : '#FF6B6B', fontSize: 11, margin: 0, fontWeight: 600 }}>
                  {agent?.planActive ? 'Actif' : 'Inactif'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '20px 12px 12px' }}>
          <p style={{ color: 'rgba(255,255,255,0.22)', fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', padding: '0 12px', margin: '0 0 8px' }}>Navigation</p>
          {TABS.map(t => {
            const active = tab === t.id
            const href =
              t.id === 'overview' ? '/agent/dashboard' :
              t.id === 'properties' ? '/agent/dashboard/properties' :
              t.id === 'contracts' ? '/agent/dashboard/contracts' :
              t.id === 'notifications' ? '/agent/dashboard/notifications' :
              '/agent/dashboard/profile'

            return (
              <Link key={t.id} to={href}
                onClick={() => setSidebarOpen(false)}
                className="nav-item"
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                  padding: '11px 14px', borderRadius: 10, border: 'none', cursor: 'pointer',
                  background: active ? 'rgba(108,99,255,0.18)' : 'transparent',
                  color: active ? '#A89DFF' : 'rgba(255,255,255,0.45)',
                  fontFamily: 'Sora, sans-serif', fontSize: 13, fontWeight: active ? 700 : 500,
                  marginBottom: 3, textAlign: 'left',
                  transition: 'all 0.15s',
                }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: active ? 'rgba(108,99,255,0.25)' : 'rgba(255,255,255,0.05)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <t.icon size={15} color={active ? '#A89DFF' : 'rgba(255,255,255,0.35)'} />
                </div>
                {t.label}
                {t.id === 'notifications' && unread > 0 && (
                  <span style={{ marginLeft: 'auto', background: '#FF6B6B', color: '#fff', fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 99, lineHeight: 1.5 }}>{unread}</span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div style={{ padding: '12px 12px 20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <button onClick={logout} className="nav-item" style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '11px 14px', borderRadius: 10, border: 'none', cursor: 'pointer',
            background: 'transparent', color: 'rgba(255,255,255,0.3)',
            fontFamily: 'Sora, sans-serif', fontSize: 13, fontWeight: 500, textAlign: 'left',
          }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <LogOut size={15} color="rgba(255,255,255,0.3)" />
            </div>
            Déconnexion
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="main-content" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>

        {/* Top Bar */}
        <header style={{
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #EBEBF5',
          padding: '0 28px',
          height: 64,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 50,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              onClick={() => setSidebarOpen(s => !s)}
              style={{ border: 'none', background: '#F7F8FC', borderRadius: 8, width: 38, height: 38, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s', ...(!sidebarOpen ? { background: 'rgba(108,99,255,0.1)' } : {}) }}
              onMouseOver={e => e.currentTarget.style.background = '#EBEBF5'}
              onMouseOut={e => e.currentTarget.style.background = !sidebarOpen ? 'rgba(108,99,255,0.1)' : '#F7F8FC'}
            >
              <Menu size={20} color={!sidebarOpen ? "#6C63FF" : "#374151"} />
            </button>
            {/* <div style={{ position: 'relative' }}>
              <input
                placeholder="Rechercher une annonce, un client…"
                style={{ ...inp, width: 280, paddingLeft: 38, fontSize: 13, height: 38 }}
              />
              <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div> */}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              style={{ position: 'relative', background: '#F7F8FC', border: '1.5px solid #EBEBF5', borderRadius: 10, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              onClick={() => setTab('notifications')}
            >
              <Bell size={17} color="#6B7280" />
              {unread > 0 && (
                <span style={{
                  position: 'absolute', top: -4, right: -4,
                  width: 16, height: 16, background: '#FF6B6B',
                  borderRadius: '50%', border: '2px solid #fff',
                  fontSize: 9, color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800
                }}>{unread}</span>
              )}
            </button>

            <div style={{ width: 1, height: 24, background: '#EBEBF5' }} />

            <div
              style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '4px 8px 4px 4px', borderRadius: 10, border: '1.5px solid #EBEBF5', background: '#FAFAFA', transition: 'all 0.15s' }}
              onClick={() => setTab('profile')}
            >
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: 'linear-gradient(135deg, #FFB800, #FF6B6B)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: 13, color: '#fff', overflow: 'hidden',
              }}>
                {agent?.photo
                  ? <img src={agent.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : agent?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <div style={{ lineHeight: 1.3 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#1A1A2E', margin: 0 }}>{agent?.name?.split(' ')[0] || 'Agent'}</p>
                <p style={{ fontSize: 10, color: '#9CA3AF', margin: 0, fontWeight: 500 }}>Agent </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main style={{ flex: 1, padding: '28px 28px 56px' }}>
          {/* Breadcrumb / title */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 500 }}>samsar</span>
              <ChevronRight size={12} color="#D1D5DB" />
              <span style={{ fontSize: 12, color: ACCENT, fontWeight: 600 }}>{TABS.find(t => t.id === tab)?.label}</span>
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: '#1A1A2E', margin: 0, letterSpacing: -0.5 }}>
              {TABS.find(t => t.id === tab)?.label}
            </h1>
            {tab === 'overview' && (
              <p style={{ fontSize: 14, color: '#6B7280', margin: '4px 0 0', fontWeight: 500 }}>
                Bonjour, <strong style={{ color: '#1A1A2E' }}>{agent?.name?.split(' ')[0] || 'Agent'}</strong> 👋 Voici un aperçu de votre activité.
              </p>
            )}
          </div>

          {/* ── OVERVIEW ── */}
          {tab === 'overview' && (
            <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

              {/* KPI Cards */}
              <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 18 }}>
                {[
                  { label: 'Vues totales', value: stats.totalViews || 0, icon: <Eye size={20} color="#fff" />, grad: 'linear-gradient(135deg, #6C63FF, #A78BFA)', change: '+12%', positive: true },
                  { label: 'Clients actifs', value: (stats.totalWhatsapp || 0) + (stats.totalLikes || 0), icon: <User size={20} color="#fff" />, grad: 'linear-gradient(135deg, #06D6A0, #34D399)', change: '+8%', positive: true },
                  { label: 'Annonces', value: `${stats.activeProperties || 0}/${stats.totalProperties || 0}`, icon: <Home size={20} color="#fff" />, grad: 'linear-gradient(135deg, #FFB800, #FB923C)', change: 'actives', positive: true },
                  { label: 'Revenu estimé', value: `${((stats.totalProperties || 0) * 15000).toLocaleString()}`, icon: <BarChart2 size={20} color="#fff" />, grad: 'linear-gradient(135deg, #FF6B6B, #F43F5E)', change: '+18%', positive: true, suffix: ' MAD' },
                ].map((s, i) => (
                  <div key={i} className="stat-card" style={{ ...card, overflow: 'hidden', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: -20, right: -20, width: 90, height: 90, borderRadius: '50%', background: s.grad, opacity: 0.08 }} />
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                      <div>
                        <p style={{ fontSize: 11, fontWeight: 600, color: '#9CA3AF', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: 0.8 }}>{s.label}</p>
                        <p style={{ fontSize: 28, fontWeight: 800, color: '#1A1A2E', margin: 0, letterSpacing: -1 }}>
                          {typeof s.value === 'number' ? s.value.toLocaleString() : s.value}
                          {s.suffix && <span style={{ fontSize: 14, fontWeight: 600, color: '#6B7280', marginLeft: 4 }}>{s.suffix}</span>}
                        </p>
                        <p style={{ fontSize: 12, color: s.positive ? '#06D6A0' : '#FF6B6B', margin: '6px 0 0', fontWeight: 700 }}>
                          {s.change} <span style={{ color: '#9CA3AF', fontWeight: 400 }}>ce mois</span>
                        </p>
                      </div>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: s.grad, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
                        {s.icon}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts */}
              <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 18 }}>
                <div style={card}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
                    <div>
                      <h3 style={{ fontSize: 15, fontWeight: 800, color: '#1A1A2E', margin: 0 }}>Vues des annonces</h3>
                      <p style={{ fontSize: 12, color: '#9CA3AF', margin: '3px 0 0', fontWeight: 500 }}>Évolution mensuelle</p>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 99, background: '#E8E6FF', color: ACCENT }}>2026</span>
                  </div>
                  <ResponsiveContainer width="100%" height={210}>
                    <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barSize={14}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dbe0e2" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF', fontFamily: 'Sora' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#9CA3AF', fontFamily: 'Sora' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ fontFamily: 'Sora', fontSize: 12, borderRadius: 10, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }} />
                      <Bar dataKey="vues" radius={[6, 6, 0, 0]}>
                        {barData.map((_, i) => (
                          <Cell key={i} fill={i === currentMonth ? ACCENT : '#E5E7EB'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div style={card}>
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: '#1A1A2E', margin: '0 0 4px' }}>Types de biens</h3>
                  <p style={{ fontSize: 12, color: '#9CA3AF', margin: '0 0 18px', fontWeight: 500 }}>Répartition du portefeuille</p>
                  <ResponsiveContainer width="100%" height={150}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={68}  dataKey="value">
                        {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                    {pieData.map((item, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 8, height: 8, borderRadius: '50%', background: PIE_COLORS[i] }} />
                          <span style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>{item.name}</span>
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 800, color: '#1A1A2E' }}>
                          {pieData.reduce((a, b) => a + b.value, 0) > 0 ? Math.round((item.value / pieData.reduce((a, b) => a + b.value, 0)) * 100) : 0}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Secondary stats */}
              <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
                {[
                  { label: 'Sauvegardes', value: stats.totalSaves || 0, icon: <Bookmark size={18} />, color: '#6C63FF' },
                  { label: 'Vues profil', value: stats.profileViews || 0, icon: <User size={18} />, color: '#06D6A0' },
                  { label: 'Contrats', value: contracts.length, icon: <FileText size={18} />, color: '#FFB800' },
                  { label: 'WhatsApp clics', value: stats.totalWhatsapp || 0, icon: <MessageCircle size={18} />, color: '#FF6B6B' },
                ].map((s, i) => (
                  <div key={i} style={{ ...card, display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, flexShrink: 0 }}>
                      {s.icon}
                    </div>
                    <div>
                      <p style={{ fontSize: 22, fontWeight: 800, color: '#1A1A2E', margin: 0, letterSpacing: -0.5 }}>
                        {typeof s.value === 'number' ? s.value.toLocaleString() : s.value}
                      </p>
                      <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0, fontWeight: 500 }}>{s.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent properties */}
              <div style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: '#1A1A2E', margin: 0 }}>Annonces récentes</h3>
                  <button onClick={() => setTab('properties')} style={{ fontSize: 12, color: ACCENT, background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 700, fontFamily: 'Sora, sans-serif', display: 'flex', alignItems: 'center', gap: 4 }}>
                    Voir tout <ChevronRight size={14} />
                  </button>
                </div>
                {properties.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <div style={{ width: 60, height: 60, borderRadius: 16, background: '#F7F8FC', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                      <Home size={26} color="#D1D5DB" />
                    </div>
                    <p style={{ fontSize: 14, color: '#9CA3AF', margin: 0, fontWeight: 500 }}>Aucune annonce pour le moment</p>
                  </div>
                ) : (
                  <div>
                    {properties.slice(0, 5).map((p: any, i: number) => (
                      <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderTop: i > 0 ? '1px solid #F7F8FC' : 'none' }}>
                        <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=120&q=60'} alt={p.title} style={{ width: 54, height: 54, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 14, fontWeight: 700, color: '#1A1A2E', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</p>
                          <p style={{ fontSize: 12, color: '#9CA3AF', margin: '3px 0 0', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={11} />{formatPrice(p.price)} · {p.city}
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: 15, fontWeight: 800, color: '#1A1A2E', margin: 0 }}>{p.stats?.views || 0}</p>
                            <p style={{ fontSize: 10, color: '#9CA3AF', margin: 0, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Vues</p>
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 99, background: p.status === 'AVAILABLE' ? '#DCFCE7' : '#F7F8FC', color: p.status === 'AVAILABLE' ? '#16A34A' : '#9CA3AF' }}>
                            {p.status === 'AVAILABLE' ? '● Actif' : '○ Brouillon'}
                          </span>
                          <Link to={`/property/${p.id}`} style={{ width: 32, height: 32, borderRadius: 8, border: '1.5px solid #EBEBF5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF' }}>
                            <ArrowUpRight size={14} />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── PROPERTIES ── */}
          {tab === 'properties' && (
            <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {agent?.planActive ? (
                  <button onClick={() => setShowAddProp(true)} className="btn-p" style={btnP}>
                    <Plus size={15} /> Nouvelle annonce
                  </button>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#FFF5F5', border: '1.5px solid #FECACA', borderRadius: 10, padding: '11px 16px' }}>
                    <AlertCircle size={16} color="#FF6B6B" />
                    <p style={{ fontSize: 13, color: '#FF6B6B', margin: 0, fontWeight: 600 }}>Abonnement inactif — Contactez l'administrateur.</p>
                  </div>
                )}
              </div>

              {properties.length === 0 ? (
                <div style={{ ...card, textAlign: 'center', padding: '64px 24px' }}>
                  <div style={{ width: 72, height: 72, borderRadius: 20, background: '#F7F8FC', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
                    <Home size={32} color="#D1D5DB" />
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1A1A2E', margin: '0 0 8px' }}>Aucune annonce publiée</h3>
                  <p style={{ fontSize: 14, color: '#9CA3AF', maxWidth: 360, margin: '0 auto 20px', lineHeight: 1.6 }}>Attirez plus de clients en publiant votre premier bien immobilier.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 20 }}>
                  {properties.map((p: any) => (
                    <div key={p.id} className="prop-card" style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', border: '1px solid #F0F0F5', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                      <div style={{ position: 'relative', height: 190 }}>
                        <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=400&q=60'} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.3))' }} />
                        <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
                          <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 99, background: p.status === 'AVAILABLE' ? '#06D6A0' : 'rgba(255,255,255,0.8)', color: p.status === 'AVAILABLE' ? '#fff' : '#6B7280' }}>
                            {p.status === 'AVAILABLE' ? '● Actif' : '○ Brouillon'}
                          </span>
                        </div>
                        <div style={{ position: 'absolute', bottom: 12, right: 12 }}>
                          <span style={{ fontSize: 13, fontWeight: 800, padding: '5px 12px', borderRadius: 99, background: 'rgba(255,255,255,0.95)', color: '#1A1A2E' }}>{formatPrice(p.price)}</span>
                        </div>
                      </div>
                      <div style={{ padding: '16px 18px' }}>
                        <h4 style={{ fontSize: 14, fontWeight: 800, color: '#1A1A2E', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</h4>
                        <p style={{ fontSize: 12, color: '#9CA3AF', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 500 }}>
                          <MapPin size={12} />{p.city}{p.district ? `, ${p.district}` : ''}
                        </p>
                        <div style={{ borderTop: '1px solid #F7F8FC', paddingTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', gap: 14 }}>
                            {[
                              { icon: <Eye size={13} />, val: p.stats?.views || 0, color: ACCENT },
                              { icon: <Heart size={13} />, val: p.stats?.likes || 0, color: '#FF6B6B' },
                              { icon: <MessageCircle size={13} />, val: p.stats?.whatsappClicks || 0, color: '#06D6A0' },
                            ].map((s, i) => (
                              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6B7280', fontWeight: 600 }}>
                                <span style={{ color: s.color }}>{s.icon}</span>{s.val}
                              </span>
                            ))}
                          </div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <Link to={`/property/${p.id}`} style={{ width: 32, height: 32, borderRadius: 8, border: '1.5px solid #EBEBF5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF' }}>
                              <Eye size={14} />
                            </Link>
                            <button onClick={() => handleDeleteProp(p.id)} className="del-btn" style={{ width: 32, height: 32, borderRadius: 8, border: '1.5px solid #FECACA', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#FF6B6B', transition: 'all 0.15s' }}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── CONTRACTS ── */}
          {tab === 'contracts' && (
            <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <button onClick={() => setShowAddContract(true)} className="btn-p" style={btnP}>
                  <Plus size={15} /> Nouveau contrat
                </button>
              </div>

              {showAddContract && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,12,41,0.6)', padding: 16, backdropFilter: 'blur(4px)' }}>
                  <div style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 480, boxShadow: '0 32px 80px rgba(0,0,0,0.2)' }}>
                    <div style={{ padding: '22px 28px', borderBottom: '1px solid #F0F0F5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1A1A2E', margin: 0 }}>Nouveau contrat</h3>
                      <button onClick={() => setShowAddContract(false)} style={{ background: '#F7F8FC', border: 'none', borderRadius: 8, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={16} color="#6B7280" /></button>
                    </div>
                    <div style={{ padding: 28 }}>
                      <form id="add-contract-form" onSubmit={handleAddContract} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {formError && <div style={{ background: '#FFF5F5', border: '1.5px solid #FECACA', borderRadius: 10, padding: '12px 16px', fontSize: 13, color: '#FF6B6B', fontWeight: 600 }}>{formError}</div>}
                        {[
                          { label: 'Nom du client *', key: 'clientName', type: 'text', placeholder: 'Karim Benjelloun' },
                          { label: 'Téléphone', key: 'clientPhone', type: 'text', placeholder: '+212 6 00 00 00 00' },
                          { label: 'Prix convenu (MAD)', key: 'price', type: 'number', placeholder: '500 000' },
                        ].map(f => (
                          <div key={f.key}>
                            <label style={lbl}>{f.label}</label>
                            <input type={f.type} value={(cForm as any)[f.key]} onChange={e => setCForm({ ...cForm, [f.key]: e.target.value })} required={f.label.includes('*')} style={inp} placeholder={f.placeholder} />
                          </div>
                        ))}
                        <div>
                          <label style={lbl}>Type de document</label>
                          <select value={cForm.type} onChange={e => setCForm({ ...cForm, type: e.target.value })} style={{ ...inp, cursor: 'pointer' }}>
                            <option value="sale">Compromis de vente</option>
                            <option value="rent">Contrat de location</option>
                            <option value="mandate">Mandat de vente</option>
                          </select>
                        </div>
                        <div>
                          <label style={lbl}>Annonce associée (optionnel)</label>
                          <select value={cForm.propertyId} onChange={e => setCForm({ ...cForm, propertyId: e.target.value })} style={{ ...inp, cursor: 'pointer' }}>
                            <option value="">Aucune annonce</option>
                            {properties.map((p: any) => <option key={p.id} value={p.id}>{p.title}</option>)}
                          </select>
                        </div>
                      </form>
                    </div>
                    <div style={{ padding: '18px 28px', borderTop: '1px solid #F0F0F5', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                      <button onClick={() => setShowAddContract(false)} className="btn-s" style={btnS}>Annuler</button>
                      <button type="submit" form="add-contract-form" disabled={formLoading} className="btn-p" style={{ ...btnP, opacity: formLoading ? 0.7 : 1 }}>
                        {formLoading ? <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> : <><Zap size={14} /> Générer</>}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {contracts.length === 0 ? (
                <div style={{ ...card, textAlign: 'center', padding: '64px 24px' }}>
                  <div style={{ width: 72, height: 72, borderRadius: 20, background: '#F7F8FC', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
                    <FileText size={32} color="#D1D5DB" />
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1A1A2E', margin: '0 0 8px' }}>Aucun contrat généré</h3>
                  <p style={{ fontSize: 14, color: '#9CA3AF', maxWidth: 360, margin: '0 auto', lineHeight: 1.6 }}>Utilisez notre outil pour préparer rapidement vos compromis et mandats.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
                  {contracts.map((c: any) => (
                    <div key={c.id} style={{ ...card, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
                      {/* Ribbon / Status strip on the left */}
                      <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 4, background: c.status === 'signed' ? '#10B981' : '#F59E0B' }} />
                      
                      <div style={{ paddingLeft: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                          <div>
                            <h4 style={{ fontSize: 16, fontWeight: 800, color: '#1A1A2E', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <User size={15} color="#9CA3AF" />
                              {c.clientName}
                            </h4>
                            <p style={{ fontSize: 13, color: '#6B7280', margin: '4px 0 0', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <FileText size={13} />
                              {c.type === 'sale' ? 'Compromis de vente' : c.type === 'rent' ? 'Contrat de location' : 'Mandat de vente'}
                            </p>
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 800, padding: '6px 14px', borderRadius: 8, background: c.status === 'signed' ? '#DCFCE7' : '#FEF3C7', color: c.status === 'signed' ? '#10B981' : '#D97706', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                            {c.status === 'signed' ? '✓ SIGNÉ' : '⏳ EN ATTENTE'}
                          </span>
                        </div>

                        {/* Extra Data row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16, background: '#FAFAFA', borderRadius: 10, border: '1px solid #F3F4F6', padding: '12px 14px' }}>
                          <div>
                            <p style={{ fontSize: 10, color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 700, margin: '0 0 4px', letterSpacing: 0.5 }}>Téléphone Client</p>
                            <p style={{ fontSize: 12, color: '#1A1A2E', fontWeight: 600, margin: 0, display: 'flex', alignItems: 'center', gap: 5 }}>
                              <MessageCircle size={12} color={ACCENT} /> {c.clientPhone || 'Non renseigné'}
                            </p>
                          </div>
                          <div>
                            <p style={{ fontSize: 10, color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 700, margin: '0 0 4px', letterSpacing: 0.5 }}>Date de création</p>
                            <p style={{ fontSize: 12, color: '#1A1A2E', fontWeight: 600, margin: 0 }}>
                              {formatDate(c.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div style={{ background: '#F7F8FC', borderRadius: 10, padding: '12px 14px', marginBottom: 16, flex: 1, border: '1px solid #E5E7EB' }}>
                          <p style={{ fontSize: 10, color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 700, margin: '0 0 6px', letterSpacing: 0.5 }}>Contenu / Notes</p>
                          <pre style={{ fontSize: 11, color: '#6B7280', margin: 0, fontFamily: 'monospace', overflow: 'hidden', whiteSpace: 'pre-wrap', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                            {c.content || 'Aucune note ou contenu renseigné.'}
                          </pre>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #F3F4F6', paddingTop: 16 }}>
                          <div>
                            <p style={{ fontSize: 10, color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 700, margin: '0 0 2px', letterSpacing: 0.5 }}>Montant</p>
                            <p style={{ fontSize: 18, fontWeight: 800, color: '#1A1A2E', margin: 0, letterSpacing: -0.5 }}>
                              {c.price ? formatPrice(c.price) : 'À définir'}
                            </p>
                          </div>
                          {c.status !== 'signed' && (
                            <button onClick={() => handleSignContract(c.id)} className="btn-p" style={{ ...btnP, padding: '8px 16px', fontSize: 12, gap: 6 }}>
                              <Upload size={14} /> Marquer comme signé
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── NOTIFICATIONS ── */}
          {tab === 'notifications' && (
            <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {unread > 0 && (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={handleReadAll} className="btn-s" style={btnS}>
                    <CheckCircle2 size={14} /> Tout marquer comme lu
                  </button>
                </div>
              )}
              {notifs.length === 0 ? (
                <div style={{ ...card, textAlign: 'center', padding: '64px 24px' }}>
                  <div style={{ width: 72, height: 72, borderRadius: 20, background: '#F7F8FC', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
                    <Bell size={32} color="#D1D5DB" />
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1A1A2E', margin: '0 0 8px' }}>Vous êtes à jour !</h3>
                  <p style={{ fontSize: 14, color: '#9CA3AF' }}>Aucune nouvelle notification.</p>
                </div>
              ) : (
                <div style={{ ...card, padding: 0, overflow: 'hidden' }}>
                  {notifs.map((n: any, i: number) => {
                    const styles: any = {
                      success: { bg: '#DCFCE7', accent: '#16A34A', icon: '✓' },
                      warning: { bg: '#FFFBEB', accent: '#D97706', icon: '!' },
                      error: { bg: '#FFF5F5', accent: '#FF6B6B', icon: '✕' },
                      info: { bg: '#EEF2FF', accent: ACCENT, icon: 'i' },
                    }
                    const s = styles[n.type] || styles.info
                    return (
                      <div key={n.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '18px 22px', borderTop: i > 0 ? '1px solid #F7F8FC' : 'none', background: n.isRead ? '#fff' : '#FAFBFF', transition: 'background 0.15s' }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 14, color: s.accent, fontWeight: 800 }}>
                          {s.icon}
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: 13, fontWeight: n.isRead ? 500 : 700, color: '#1A1A2E', margin: 0, lineHeight: 1.5 }}>{n.message}</p>
                          <p style={{ fontSize: 11, color: '#9CA3AF', margin: '5px 0 0', fontWeight: 500 }}>{formatDate(n.createdAt)}</p>
                        </div>
                        {!n.isRead && <div style={{ width: 8, height: 8, borderRadius: '50%', background: ACCENT, flexShrink: 0, marginTop: 8 }} />}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── PROFILE ── */}
          {tab === 'profile' && (
            <div className="fade-in">
              <div style={card}>
                {/* Hero section */}
                <div style={{
                  background: 'linear-gradient(135deg, #0F0C29, #302B63, #24243E)',
                  borderRadius: 14, padding: '32px 28px', marginBottom: 28,
                  display: 'flex', alignItems: 'center', gap: 24, position: 'relative', overflow: 'hidden',
                }}>
                  <div style={{ position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: '50%', background: 'rgba(108,99,255,0.15)' }} />
                  <div style={{ position: 'absolute', bottom: -30, right: 100, width: 120, height: 120, borderRadius: '50%', background: 'rgba(6,214,160,0.1)' }} />
                  <div style={{ position: 'relative' }}>
                    <div style={{
                      width: 80, height: 80, borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FFB800, #FF6B6B)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 32, fontWeight: 800, color: '#fff', overflow: 'hidden',
                      border: '3px solid rgba(255,255,255,0.2)',
                    }}>
                      {agent?.photo
                        ? <img src={agent.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : agent?.name?.charAt(0)?.toUpperCase() || 'A'}
                    </div>
                    <div style={{ position: 'absolute', bottom: 0, right: 0, width: 22, height: 22, borderRadius: '50%', background: agent?.planActive ? '#06D6A0' : '#FF6B6B', border: '2px solid #0F0C29' }} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: 20, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: -0.5 }}>{agent?.name}</h2>
                    <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', margin: '4px 0 10px', fontWeight: 500 }}>{user?.email}</p>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 99, background: agent?.planActive ? 'rgba(6,214,160,0.2)' : 'rgba(255,107,107,0.2)', color: agent?.planActive ? '#06D6A0' : '#FF6B6B', border: `1px solid ${agent?.planActive ? 'rgba(6,214,160,0.3)' : 'rgba(255,107,107,0.3)'}` }}>
                        {agent?.planActive ? '✓ Abonnement actif' : '✗ Abonnement inactif'}
                      </span>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 99, background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)' }}>
                        Agent immobilier
                      </span>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleProfileSave}>
                  {/* Photo upload */}
                  <div style={{ marginBottom: 28, padding: '20px', background: '#F7F8FC', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                    <div style={{ width: 80, height: 80, borderRadius: '50%', overflow: 'hidden', border: '3px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', flexShrink: 0 }}>
                      {profileForm.photo
                        ? <img src={profileForm.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #FFB800, #FF6B6B)', fontWeight: 800, color: '#fff', fontSize: 28 }}>
                          {agent?.name?.charAt(0)?.toUpperCase() || 'A'}
                        </div>}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#1A1A2E' }}>Photo de profil</p>
                      <p style={{ margin: '4px 0 12px', fontSize: 12, color: '#9CA3AF', fontWeight: 500 }}>JPEG, PNG — max 5 MB. La photo est sauvegardée instantanément.</p>
                      <label style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer',
                        padding: '9px 18px', background: '#fff', border: '1.5px solid #EBEBF5',
                        borderRadius: 10, fontWeight: 700, color: '#374151', fontSize: 13,
                        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                        opacity: profileImgUploading ? 0.6 : 1,
                      }}>
                        {profileImgUploading
                          ? <><span style={{ width: 14, height: 14, border: '2px solid #D1D5DB', borderTopColor: ACCENT, borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} /> Téléversement…</>
                          : <><Camera size={15} color={ACCENT} /> Changer la photo</>}
                        <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleProfileImgUpload} disabled={profileImgUploading} />
                      </label>
                    </div>
                    {profileImgError && (
                      <div style={{ width: '100%', background: '#FFF5F5', border: '1.5px solid #FECACA', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#FF6B6B', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <AlertCircle size={14} />{profileImgError}
                      </div>
                    )}
                  </div>

                  <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                    <div>
                      <label style={lbl}>Nom complet</label>
                      <input value={profileForm.name || ''} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} style={inp} placeholder="Votre nom complet" />
                    </div>
                    <div>
                      <label style={lbl}>Téléphone professionnel</label>
                      <input value={profileForm.phone || ''} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} style={inp} placeholder="+212 6 00 00 00 00" />
                    </div>
                    <div>
                      <label style={lbl}>Ville principale</label>
                      <select value={profileForm.city || ''} onChange={e => setProfileForm({ ...profileForm, city: e.target.value })} style={{ ...inp, cursor: 'pointer' }}>
                        {CITIES.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={lbl}>Statut abonnement</label>
                      <div style={{ ...inp, display: 'flex', alignItems: 'center', gap: 10, background: agent?.planActive ? '#DCFCE7' : '#FFF5F5', border: `1.5px solid ${agent?.planActive ? '#BBF7D0' : '#FECACA'}` }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: agent?.planActive ? '#16A34A' : '#FF6B6B' }} />
                        <span style={{ fontWeight: 700, color: agent?.planActive ? '#16A34A' : '#FF6B6B', fontSize: 13 }}>
                          {agent?.planActive ? 'Actif' : 'Inactif'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label style={lbl}>Plan expire le</label>
                      <input value={agent?.planExpiresAt ? formatDate(agent.planExpiresAt) : '—'} readOnly style={{ ...inp, background: '#F7F8FC', color: '#9CA3AF' }} />
                    </div>
                    <div>
                      <label style={lbl}>Compte créé le</label>
                      <input value={agent?.createdAt ? formatDate(agent.createdAt) : '—'} readOnly style={{ ...inp, background: '#F7F8FC', color: '#9CA3AF' }} />
                    </div>
                  </div>

                  <div style={{ marginBottom: 28 }}>
                    <label style={lbl}>Biographie publique</label>
                    <textarea value={profileForm.bio || ''} onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })} style={{ ...inp, height: 110, padding: '12px 14px', resize: 'vertical' as any }} placeholder="Décrivez votre expertise et votre expérience en immobilier…" />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                    <button type="submit" disabled={profileLoading} className="btn-p" style={{ ...btnP, opacity: profileLoading ? 0.7 : 1 }}>
                      {profileLoading
                        ? <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                        : <><CheckCircle2 size={14} /> Enregistrer le profil</>}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modal: Add Property (Moved outside main-content) */}
      {showAddProp && (
        <div onClick={() => setShowAddProp(false)} style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,12,41,0.6)', padding: 16, overflowY: 'auto', backdropFilter: 'blur(4px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 720, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 32px 80px rgba(0,0,0,0.2)' }}>
            <div style={{ padding: '22px 28px', borderBottom: '1px solid #F0F0F5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1A1A2E', margin: 0 }}>Nouvelle annonce</h3>
                <p style={{ fontSize: 12, color: '#9CA3AF', margin: '3px 0 0', fontWeight: 500 }}>Remplissez les caractéristiques du bien</p>
              </div>
              <button onClick={() => setShowAddProp(false)} style={{ background: '#F7F8FC', border: 'none', borderRadius: 8, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={16} color="#6B7280" /></button>
            </div>

            <div style={{ overflowY: 'auto', padding: '28px' }}>
              <form id="add-prop-form" onSubmit={handleAddProp}>
                {formError && (
                  <div style={{ background: '#FFF5F5', border: '1.5px solid #FECACA', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, fontSize: 13, color: '#FF6B6B', fontWeight: 600 }}>
                    <AlertCircle size={15} />{formError}
                  </div>
                )}
                <div style={{ marginBottom: 18 }}>
                  <label style={lbl}>Titre de l'annonce *</label>
                  <input value={propForm.title} onChange={e => setPropForm({ ...propForm, title: e.target.value })} required style={inp} placeholder="Ex: Bel appartement au cœur de Guéliz" />
                </div>
                <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>
                  {[
                    { label: 'Prix (MAD) *', type: 'number', key: 'price', placeholder: '1 200 000' },
                    { label: 'Surface (m²)', type: 'number', key: 'surface', placeholder: '120' },
                    { label: 'Chambres', type: 'number', key: 'rooms', placeholder: '3' },
                    { label: 'Salles de bain', type: 'number', key: 'bathrooms', placeholder: '2' },
                    { label: 'Quartier', type: 'text', key: 'district', placeholder: 'Guéliz' }
                  ].map(f => (
                    <div key={f.key}>
                      <label style={lbl}>{f.label}</label>
                      <input type={f.type} value={propForm[f.key]} onChange={e => setPropForm({ ...propForm, [f.key]: e.target.value })} style={inp} placeholder={f.placeholder} required={f.label.includes('*')} />
                    </div>
                  ))}
                </div>

                <div style={{ marginBottom: 18 }}>
                  <label style={lbl}>Localisation sur la carte (Cliquez pour placer le repère)</label>
                  <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                    <input type="text" value={mapSearchQuery} onChange={e => setMapSearchQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleMapSearch())} style={{ ...inp, flex: 1 }} placeholder="Rechercher une ville, quartier..." />
                    <button type="button" onClick={handleMapSearch} className="btn-s" style={{ ...btnS, background: '#FAFAFA' }}>Chercher</button>
                    <button type="button" onClick={handleGetCurrentLocation} disabled={isLocating} className="btn-s" style={{ ...btnS, background: '#FAFAFA', padding: '10px 14px' }} title="Ma position">
                      <MapPin size={16} />
                    </button>
                  </div>
                  <div style={{ height: 250, borderRadius: 12, overflow: 'hidden', border: '1px solid #E5E7EB', marginBottom: 10, zIndex: 0, position: 'relative' }}>
                    <MapContainer center={[propForm.lat ? parseFloat(propForm.lat) : 33.5731, propForm.lng ? parseFloat(propForm.lng) : -7.5898]} zoom={12} style={{ height: '100%', width: '100%' }}>
                      <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
                      <LocationMarker form={propForm} setForm={setPropForm} />
                    </MapContainer>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <label style={lbl}>Latitude GPS</label>
                      <input type="number" value={propForm.lat} onChange={e => setPropForm({ ...propForm, lat: e.target.value })} style={inp} placeholder="33.5731" />
                    </div>
                    <div>
                      <label style={lbl}>Longitude GPS</label>
                      <input type="number" value={propForm.lng} onChange={e => setPropForm({ ...propForm, lng: e.target.value })} style={inp} placeholder="-7.5898" />
                    </div>
                  </div>
                </div>
                <div className="form-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 18 }}>
                  {[
                    { label: 'Transaction', key: 'type', options: [{ v: 'SALE', l: 'Vente' }, { v: 'RENT', l: 'Location' }] },
                    { label: 'Ville', key: 'city', options: CITIES.map(c => ({ v: c, l: c })) },
                    { label: 'Type de bien', key: 'propertyType', options: PTYPES.map(t => ({ v: t, l: t.charAt(0).toUpperCase() + t.slice(1) })) },
                  ].map(f => (
                    <div key={f.key}>
                      <label style={lbl}>{f.label}</label>
                      <select value={propForm[f.key]} onChange={e => setPropForm({ ...propForm, [f.key]: e.target.value })} style={{ ...inp, cursor: 'pointer' }}>
                        {f.options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom: 18 }}>
                  <label style={lbl}>Description</label>
                  <textarea value={propForm.description} onChange={e => setPropForm({ ...propForm, description: e.target.value })} style={{ ...inp, height: 90, padding: '10px 14px', resize: 'vertical' as any }} placeholder="Une description attractive de votre bien…" />
                </div>
                <div>
                  <label style={lbl}>Photos</label>
                  <label style={{ display: 'flex', flexDirection: 'column' as any, alignItems: 'center', padding: '28px', border: '2px dashed #E8E8F0', borderRadius: 12, cursor: 'pointer', textAlign: 'center' as any, background: '#FAFAFA', transition: 'border-color 0.15s' }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: '#F0EEFF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                      <Upload size={22} color={ACCENT} />
                    </div>
                    <p style={{ fontSize: 13, color: '#374151', margin: 0, fontWeight: 600 }}>{imgUploading ? 'Téléversement en cours…' : 'Cliquez ou glissez-déposez'}</p>
                    <p style={{ fontSize: 11, color: '#9CA3AF', margin: '4px 0 0' }}>JPEG, PNG jusqu'à 5 MB</p>
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImgUpload} disabled={imgUploading} />
                  </label>
                  {propForm.images.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
                      {propForm.images.map((url: string, i: number) => (
                        <div key={i} style={{ position: 'relative' }}>
                          <img src={url} alt="Preview" style={{ width: 76, height: 76, borderRadius: 10, objectFit: 'cover', border: '1.5px solid #EBEBF5' }} />
                          <button type="button" onClick={() => setPropForm((f: any) => ({ ...f, images: f.images.filter((_: any, j: number) => j !== i) }))} style={{ position: 'absolute', top: -6, right: -6, width: 22, height: 22, background: '#FF6B6B', border: '2px solid #fff', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <X size={10} color="#fff" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </form>
            </div>

            <div style={{ padding: '18px 28px', borderTop: '1px solid #F0F0F5', display: 'flex', justifyContent: 'flex-end', gap: 10, flexShrink: 0 }}>
              <button type="button" onClick={() => setShowAddProp(false)} className="btn-s" style={btnS}>Annuler</button>
              <button type="submit" form="add-prop-form" disabled={formLoading} className="btn-p" style={{ ...btnP, opacity: formLoading ? 0.7 : 1 }}>
                {formLoading ? <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> : <><Zap size={14} /> Publier l'annonce</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Contract (Moved outside main-content) */}
      {showAddContract && (
        <div onClick={() => setShowAddContract(false)} style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,12,41,0.6)', padding: 16, backdropFilter: 'blur(4px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 480, boxShadow: '0 32px 80px rgba(0,0,0,0.2)' }}>
            <div style={{ padding: '22px 28px', borderBottom: '1px solid #F0F0F5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1A1A2E', margin: 0 }}>Nouveau contrat</h3>
              <button onClick={() => setShowAddContract(false)} style={{ background: '#F7F8FC', border: 'none', borderRadius: 8, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={16} color="#6B7280" /></button>
            </div>
            <div style={{ padding: 28 }}>
              <form id="add-contract-form" onSubmit={handleAddContract} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {formError && <div style={{ background: '#FFF5F5', border: '1.5px solid #FECACA', borderRadius: 10, padding: '12px 16px', fontSize: 13, color: '#FF6B6B', fontWeight: 600 }}>{formError}</div>}
                {[
                  { label: 'Nom du client *', key: 'clientName', type: 'text', placeholder: 'Karim Benjelloun' },
                  { label: 'Téléphone', key: 'clientPhone', type: 'text', placeholder: '+212 6 00 00 00 00' },
                  { label: 'Prix convenu (MAD)', key: 'price', type: 'number', placeholder: '500 000' },
                ].map(f => (
                  <div key={f.key}>
                    <label style={lbl}>{f.label}</label>
                    <input type={f.type} value={(cForm as any)[f.key]} onChange={e => setCForm({ ...cForm, [f.key]: e.target.value })} required={f.label.includes('*')} style={inp} placeholder={f.placeholder} />
                  </div>
                ))}
                <div>
                  <label style={lbl}>Type de document</label>
                  <select value={cForm.type} onChange={e => setCForm({ ...cForm, type: e.target.value })} style={{ ...inp, cursor: 'pointer' }}>
                    <option value="sale">Compromis de vente</option>
                    <option value="rent">Contrat de location</option>
                    <option value="mandate">Mandat de vente</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Annonce associée (optionnel)</label>
                  <select value={cForm.propertyId} onChange={e => setCForm({ ...cForm, propertyId: e.target.value })} style={{ ...inp, cursor: 'pointer' }}>
                    <option value="">Aucune annonce</option>
                    {properties.map((p: any) => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                </div>
              </form>
            </div>
            <div style={{ padding: '18px 28px', borderTop: '1px solid #F0F0F5', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button onClick={() => setShowAddContract(false)} className="btn-s" style={btnS}>Annuler</button>
              <button type="submit" form="add-contract-form" disabled={formLoading} className="btn-p" style={{ ...btnP, opacity: formLoading ? 0.7 : 1 }}>
                {formLoading ? <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> : <><Zap size={14} /> Générer</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { api, clearSession, getStoredMember, getToken, storeSession } from './api'

const SessionContext = createContext(null)
export const useSession = () => useContext(SessionContext)

export function SessionProvider({ children }) {
  const [member, setMember] = useState(getStoredMember)
  const [config, setConfig] = useState(null)

  const refreshConfig = useCallback(() => {
    api('/config').then(setConfig).catch(() => setConfig(null))
  }, [])

  useEffect(() => { refreshConfig() }, [refreshConfig])

  const value = useMemo(
    () => ({
      member,
      config,
      refreshConfig,
      isAuthed: Boolean(member && getToken()),
      signIn: (token, m) => { storeSession(token, m); setMember(m) },
      signOut: () => { clearSession(); setMember(null) },
    }),
    [member, config, refreshConfig]
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

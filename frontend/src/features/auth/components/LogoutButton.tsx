import { useNavigate } from 'react-router'

import { Button } from '@/components/ui/Button'

import { useLogout } from '../api'

export function LogoutButton() {
  const logout = useLogout()
  const navigate = useNavigate()

  return (
    <Button
      variant="secondary"
      disabled={logout.isPending}
      onClick={() => {
        logout.mutate(undefined, { onSuccess: () => void navigate('/') })
      }}
    >
      Wyloguj się
    </Button>
  )
}

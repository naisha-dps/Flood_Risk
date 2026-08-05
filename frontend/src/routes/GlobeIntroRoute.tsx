import { useNavigate } from 'react-router-dom'
import { GlobeIntro } from '@/components/globe/GlobeIntro'

export function GlobeIntroRoute() {
  const navigate = useNavigate()
  return <GlobeIntro onComplete={() => navigate('/dashboard')} />
}

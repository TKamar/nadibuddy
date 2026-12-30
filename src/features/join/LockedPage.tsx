import { LockedDoor, NoSignal } from '@/art/Scenes'
import { refreshSession } from '@/data/session'
import { Button, Scene } from '@/ui/bits'

export const LockedPage = () => (
  <Scene art={<LockedDoor className="mx-auto w-36" />} title="נכנסים רק עם קלף"
    body="זאת מסיבה סגורה. פתחו את הקישור שנשלח בקבוצת הוואטסאפ, וזה יכניס אתכם ישר פנימה." />
)
export const UnreachablePage = () => (
  <Scene art={<NoSignal />} title="אין קליטה ביער" body="לא הצלחנו לבדוק מי בדלת. בדקו את החיבור ונסו שוב."><Button onClick={refreshSession}>לנסות שוב</Button></Scene>
)

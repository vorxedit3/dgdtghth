import './ui.css';
import Fx from '@/components/Fx';
export const metadata = { title: 'BlazeNodes Hosting', description: 'Premium Minecraft server hosting' };
export default function RootLayout({children}:{children:any}){return <html lang="en"><body>{children}<Fx/></body></html>}

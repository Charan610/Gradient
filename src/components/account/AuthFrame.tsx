import Link from 'next/link';
import { BrandMark } from '@/components/ui/BrandMark';
import styles from './AuthFrame.module.scss';
export function AuthFrame({children}:{children:React.ReactNode}) { return <main className={styles.frame}><Link href="/" className={styles.brand}><BrandMark/>Gradient</Link><div className={styles.layout}><aside><span>YOUR NEXT CHAPTER</span><h2>One lesson.<br/>One step<br/><em>closer.</em></h2><p>Build the skills to write code and talk through it in an interview.</p><ol><li>Choose C++ or Java in Settings.</li><li>Keep your notes and work together.</li><li>Return whenever you’re ready.</li></ol><small>Set a daily study time that fits your classes.</small></aside><div>{children}</div></div></main>; }

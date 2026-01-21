import './globals.css';
import { Inter, Outfit } from 'next/font/google';
import { Metadata } from 'next';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata: Metadata = {
    title: 'NEXUS | Premium Music Player',
    description: 'Advanced Neo-Glass Music Player',
};

import { ThemeProvider } from '@/components/ThemeContext';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                {/* External scripts - eventually replace with next/script */}
                <script src="https://cdnjs.cloudflare.com/ajax/libs/jsmediatags/3.9.5/jsmediatags.min.js" async></script>
                <script src="https://cdn.jsdelivr.net/npm/chart.js" async></script>
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
            </head>
            <body className={`${inter.variable} ${outfit.variable} font-sans bg-background text-slate-100 antialiased overflow-hidden selection:bg-primary/30 selection:text-white`}>
                <ThemeProvider>
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}

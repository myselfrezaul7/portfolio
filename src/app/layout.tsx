import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';
import { ThemeProvider } from '@/contexts/ThemeContext';
import CommandPalette from '@/components/CommandPalette';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://mdkarim.vercel.app'),
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': '/feed.xml',
    },
  },
  title: {
    default: 'Md Rezaul Karim - Bridging Business Operations & Technology',
    template: '%s | Md Rezaul Karim',
  },
  description:
    "M.A. IMIS student in Germany specializing in Data Analytics, Supply Chain Operations, SAP BI, and IT Project Management. Bridging business processes and modern digital systems.",
  keywords: [
    'Rezaul Karim',
    'Data Analytics',
    'Operations Management',
    'Supply Chain Optimization',
    'ETL Pipelines',
    'SAP BW/4HANA',
    'SAP Signavio',
    'BPMN 2.0',
    'Power BI',
    'Jira',
    'Agile',
    'PPT Framework',
    'Digital Transformation',
    'IMIS',
    'Fachhochschule Südwestfalen',
    'Germany',
  ],
  authors: [{ name: 'Md Rezaul Karim', url: 'https://linkedin.com/in/myselfkarim' }],
  creator: 'Md Rezaul Karim',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://mdkarim.vercel.app',
    siteName: 'Md Rezaul Karim',
    title: 'Md Rezaul Karim - Bridging Business Operations & Technology',
    description:
      "M.A. IMIS student in Germany specializing in Data Analytics, Supply Chain Operations, SAP BI, and IT Project Management.",
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Md Rezaul Karim - Bridging Business Operations & Technology',
    description:
      "M.A. IMIS student in Germany | Data Analytics, SAP BI, Supply Chain Operations & IT Project Management.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
};

// JSON-LD Structured Data
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Md Rezaul Karim',
  url: 'https://mdkarim.vercel.app',
  image: 'https://mdkarim.vercel.app/images/profile.webp',
  sameAs: [
    'https://linkedin.com/in/myselfkarim',
    'https://github.com/myselfrezaul7',
  ],
  jobTitle: "Data & Operations Analyst | IT Project Management | IMIS Master's Student",
  affiliation: {
    '@type': 'CollegeOrUniversity',
    name: 'Fachhochschule Südwestfalen',
    url: 'https://www.fh-swf.de',
  },
  alumniOf: [
    {
      '@type': 'CollegeOrUniversity',
      name: 'National University, Bangladesh',
    },
  ],
  knowsAbout: [
    'Supply Chain Optimization',
    'Business Process Management',
    'SAP Signavio',
    'SAP BW/4HANA',
    'BPMN 2.0',
    'Power BI',
    'Data Analytics',
    'ETL Pipelines',
    'KPI Tracking & Dashboards',
    'PPT Framework',
    'Agile Product Management',
    'Jira & Confluence',
    'Digital Transformation',
    'AI-Assisted Workflows',
    'Prompt Engineering',
  ],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Soest',
    addressCountry: 'Germany',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#0a0a0a" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme')||(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');if(t!=='light'&&t!=='dark')t='dark';document.documentElement.setAttribute('data-theme',t);document.documentElement.style.colorScheme=t;var c=t==='light'?'#fafafa':'#0a0a0a';var m=document.querySelector('meta[name="theme-color"]');if(!m){m=document.createElement('meta');m.setAttribute('name','theme-color');document.head.appendChild(m);}m.setAttribute('content',c);}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={inter.className}>
        <ThemeProvider>
          {children}
          <CommandPalette />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}

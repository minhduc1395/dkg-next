import type { Metadata } from 'next';
import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const metadata: Metadata = {
  metadataBase: new URL('https://dkgoose.com'),
  title: 'DKG | The Gateway to Vietnam',
  description: 'DKG is the agentic entertainment OS that unifies global compliance, marketing, and production in Vietnam. Scale your business from one platform.',
  keywords: ['DKG', 'Entertainment', 'Vietnam', 'Event Management', 'Production', 'Marketing', 'Branding', 'Venue', 'Concerts', 'B2B', 'PR'],
  authors: [{ name: 'DKG Entertainment' }],
  robots: { index: true, follow: true },
  alternates: {
    canonical: 'https://dkgoose.com'
  },
  openGraph: {
    type: 'website',
    url: 'https://dkgoose.com',
    title: 'DKG - Agentic Entertainment OS',
    description: 'Power your business from one platform. DKG unifies global compliance, marketing, and production.',
    siteName: 'DKG Entertainment',
    images: [{
      url: 'https://i.postimg.cc/J0qwdSfK/Screenshot-2026-02-11-at-23-30-37.png',
      width: 1200,
      height: 630,
      alt: 'DKG Entertainment Base'
    }]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DKG - Agentic Entertainment OS',
    description: 'Power your business from one platform. DKG unifies global compliance, marketing, and production.',
    images: ['https://i.postimg.cc/J0qwdSfK/Screenshot-2026-02-11-at-23-30-37.png'],
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/png" href="https://i.postimg.cc/2qgLftP1/Untitled-design-(3).png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700;900&display=swap" rel="stylesheet" />
        <script src="https://cdn.tailwindcss.com"></script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "DKG Entertainment",
              url: "https://dkgoose.com",
              logo: "https://i.postimg.cc/2qgLftP1/Untitled-design-(3).png",
              description: "DKG is the agentic entertainment OS that unifies global compliance, marketing, and production in Vietnam.",
              sameAs: [
                "https://www.facebook.com/dkgentertainment",
                "https://www.instagram.com/dkgentertainment",
                "https://www.tiktok.com/@dkgentertainment"
              ],
              contactPoint: {
                "@type": "ContactPoint",
                telephone: "+84-777-727-116",
                contactType: "customer service",
                areaServed: ["VN", "KR"],
                availableLanguage: ["English", "Vietnamese", "Korean"]
              }
            })
          }}
        />
      </head>
      <body className="min-h-screen bg-black text-white selection:bg-[#E11D48] selection:text-white flex flex-col">
        <Navbar />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}

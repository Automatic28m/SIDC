import './globals.css';

export const metadata = { title: 'บ่อขยะใกล้บ้านฉัน ปราจีนบุรี' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}

import "@/app/globals.css";
import "@/app/_Components/touchControls/controls.css";

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata = {
  title: 'Prison Break',
  description: 'Escape the prison before it\'s too late.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

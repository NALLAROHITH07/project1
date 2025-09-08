import '../styles/globals.css';

export default function App({ Component, pageProps }) {
  return (
    <div className="min-h-screen bg-animated">
      <div className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-30">
          <div className="absolute -top-16 -left-16 w-64 h-64 bg-primary-400/40 rounded-full blur-3xl animate-blob" />
          <div className="absolute top-32 -right-16 w-72 h-72 bg-accent/40 rounded-full blur-3xl animate-blob animation-delay-2000" />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-primary-600/30 rounded-full blur-3xl animate-blob animation-delay-4000" />
        </div>
      </div>
      <Component {...pageProps} />
    </div>
  );
}

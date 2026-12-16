import './globals.css';

export const metadata = {
  title: 'Apito – Futebol',
  description: 'Jogos, resultados e classificações de futebol.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-PT">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;700&family=Source+Sans+3:wght@400;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <header>
          <div className="bar">
            <div className="logo"><i></i>Apito</div>
            <nav aria-label="Principal">
              <a href="/" aria-current="page">Jogos</a>
            </nav>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}

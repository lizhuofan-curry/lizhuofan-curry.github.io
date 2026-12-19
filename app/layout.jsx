import { SystemTheme } from "./_components/ThemeToggle";
import { Presence } from "./_components/Presence";
import "./motion.css";
import { Backdrop } from "./_components/Backdrop";
import "./globals.css";
import "./interactions.css";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { SiteFooter } from "./_components/SiteFooter";
import { SiteHeader } from "./_components/SiteHeader";
import "./reading.css";
import "./home.css";
import "./collection.css";
import "./experience.css";
import { PageFeedback } from "./_components/PageFeedback";
import { siteConfig } from "./_data/site";

export const metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: siteConfig.title,
    template: `%s · ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: siteConfig.siteUrl,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Zhuo 的个人空间",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: ["/og-image.svg"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#bfcee9",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
 var root=document.documentElement,d=root.dataset;
 function read(k){try{return localStorage.getItem("zhuo-"+k)}catch(e){return null}}
 var t=read("theme"),p=read("palette")||read("default"),h=read("hue");
 d.scheme=["dark","light"].includes(t)?t:"system";
 d.theme=d.scheme==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;
 d.palette=["mint","peach","lilac","custom"].includes(p)?p:"sky";
 d.motion=read("motion")==="off"?"off":"auto";
 root.style.setProperty("--custom-hue",h&&+h>=0&&+h<=359?String(+h):"204");
 var size=+read("size"),spacing=+read("spacing");
 if(size>=14&&size<=24)root.style.setProperty("--reader-size",size+"px");
 if(spacing>=1.5&&spacing<=2.5)root.style.setProperty("--reader-line",String(spacing))
})()`,
          }}
        />
      </head>
      <body className={`${GeistSans.variable} ${GeistMono.variable}`}>
        <SystemTheme />
        <Backdrop />
        <PageFeedback />
        <a className="skip-link" href="#main-content">
          跳到主要内容
        </a>
        <Presence>
          <SiteHeader />
          {children}
        </Presence>
        <SiteFooter />
      </body>
    </html>
  );
}

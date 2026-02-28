import Navbar from '@/components/home/Navbar'
import Hero from '@/components/home/Hero'
import About from '@/components/home/About'
import Products from '@/components/home/Products'
import WhyUs from '@/components/home/WhyUs'
import Contact from '@/components/home/Contact'
import Footer from '@/components/home/Footer'

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Products />
        <WhyUs />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

import React from 'react'
import Hero from './Hero';
import Services from './Services';
import Welcome from './Welcome';
import CryptoTransactions from './CryptoTransactions';
import WhyChooseUs from './WhyChooseUs';
import MissionSection from './MissionSection';



function Home() {
  return (
    <div>
      <Hero />
      <Services />
      <Welcome />
      <CryptoTransactions />
      <WhyChooseUs />
      <MissionSection />
      
    </div>
  )
}

export default Home;

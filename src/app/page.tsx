import { Challenge } from "@/components/Challenge";
import { Preloader, ScrollProgress, Toast, TopNav } from "@/components/Chrome";
import { Creators } from "@/components/Creators";
import { Discover } from "@/components/Discover";
import { Footer } from "@/components/Footer";
import { Growth } from "@/components/Growth";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { BreakModal, CreateModal, CreatorSheet, OnboardingModal, ShareModal } from "@/components/Modals";
import { Theater } from "@/components/Theater";

export default function Page() {
  return (
    <>
      <Preloader />
      <ScrollProgress />
      <TopNav />
      <main id="main">
        <Hero />
        <Theater />
        <HowItWorks />
        <Challenge />
        <Discover />
        <Creators />
        <Growth />
      </main>
      <Footer />
      <OnboardingModal />
      <CreateModal />
      <ShareModal />
      <CreatorSheet />
      <BreakModal />
      <Toast />
    </>
  );
}

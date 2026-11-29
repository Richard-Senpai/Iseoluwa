export interface WorkPageContent {
  seo: {
    title: string;
    description: string;
    categoryTitleSuffix: string;
  };
  stage1: {
    topLabel: string;
    projectsCountSuffix: string;
    enterPrefix: string;
    dragHint: string;
    cursorDragLabel: string;
    cursorEnterLabel: string;
    carouselAriaLabel: string;
    carouselRoleDescription: string;
    freeCallPrefix: string;
    freeCallLinkLabel: string;
    freeCallHref: string;
  };
  stage2: {
    breadcrumbPrefix: string;
    backToAllWorkLabel: string;
    indexOpenLabel: string;
    indexCloseLabel: string;
    indexDialogTitle: string;
    projectsCountSuffix: string;
    cursorViewLabel: string;
    nextCategoryLabel: string;
  };
  stage3: {
    backToCategoryPrefix: string;
    metaLabels: {
      client: string;
      industry: string;
      year: string;
      services: string;
      deliverables: string;
      role: string;
      colors: string;
    };
    sections: {
      overview: string;
      whatTheSiteDoes: string;
      howItIsBuilt: string;
      challenge: string;
      approach: string;
      result: string;
      gallery: string;
      testimonial: string;
      nextProject: string;
    };
    liveBadgeLabel: string;
    sampleBadgeLabel: string;
    conceptBadgeLabel: string;
    visitLiveSiteLabel: string;
    photoCreditsPrefix: string;
  };
  closingCta: {
    sectionLabel: string;
    headline: string;
    brandHeadline: string;
    cursorLabel: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
    whatsappCta: { label: string };
    reassurance: string;
  };
}

export const WORK_CONTENT: WorkPageContent = {
  seo: {
    title: 'Our Work | Iseoluwa',
    description:
      'Branding, websites, and marketing projects by Iseoluwa. Browse our work and see how we help businesses launch and grow.',
    categoryTitleSuffix: 'Projects | Iseoluwa',
  },
  stage1: {
    topLabel: 'WORK',
    projectsCountSuffix: 'PROJECTS',
    enterPrefix: 'Enter',
    dragHint: 'DRAG TO EXPLORE',
    cursorDragLabel: 'Drag',
    cursorEnterLabel: 'Enter',
    carouselAriaLabel: 'Work categories',
    carouselRoleDescription: 'carousel',
    freeCallPrefix: 'Not sure where to start?',
    freeCallLinkLabel: 'Book a free 20-minute call.',
    freeCallHref: '/contact?intent=call',
  },
  stage2: {
    breadcrumbPrefix: 'WORK /',
    backToAllWorkLabel: 'All work',
    indexOpenLabel: 'Index',
    indexCloseLabel: 'Close index',
    indexDialogTitle: 'Category project index',
    projectsCountSuffix: 'PROJECTS',
    cursorViewLabel: 'View',
    nextCategoryLabel: 'NEXT',
  },
  stage3: {
    backToCategoryPrefix: 'Back to',
    metaLabels: {
      client: 'CLIENT',
      industry: 'INDUSTRY',
      year: 'YEAR',
      services: 'SERVICES',
      deliverables: 'DELIVERABLES',
      role: 'ROLE',
      colors: 'PALETTE',
    },
    sections: {
      overview: '01 / OVERVIEW',
      whatTheSiteDoes: '02 / WHAT THE SITE DOES',
      howItIsBuilt: '03 / HOW IT IS BUILT',
      challenge: '02 / THE CHALLENGE',
      approach: '03 / WHAT WE DID',
      result: '04 / THE RESULT',
      gallery: '05 / PROJECT GALLERY',
      testimonial: '06 / CLIENT WORDS',
      nextProject: 'NEXT PROJECT',
    },
    liveBadgeLabel: 'LIVE SITE',
    sampleBadgeLabel: 'SAMPLE LAYOUT',
    conceptBadgeLabel: 'CONCEPT PROJECT',
    visitLiveSiteLabel: 'Visit live site',
    photoCreditsPrefix: 'Photo credits:',
  },
  closingCta: {
    sectionLabel: 'START SOMETHING',
    headline: "Have a project like this? Let's build something excellent.",
    brandHeadline: 'Want a brand like this?',
    cursorLabel: 'Talk',
    primaryCta: {
      label: 'Start a project',
      href: '/contact',
    },
    secondaryCta: {
      label: 'Book a free 20-minute call',
      href: '/contact?intent=call',
    },
    whatsappCta: {
      label: 'Message us on WhatsApp',
    },
    reassurance: 'Free 20-minute call. No obligation.',
  },
};

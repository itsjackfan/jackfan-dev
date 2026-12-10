export type WorkCategory = 'role' | 'project' | 'paper' | 'event' | 'news' | 'book';

export type WorkLink = {
  label: string;
  href: string;
};

export type WorkItem = {
  id: string;
  title: string;
  category: WorkCategory;
  date: string;
  links?: WorkLink[];
};

export const CATEGORY_LABELS: Record<WorkCategory, string> = {
  role: 'Role',
  project: 'Project',
  paper: 'Paper',
  book: 'Book',
  event: 'Event',
  news: 'News',
};

const MONTHS: Record<string, number> = {
  Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
  Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12,
};

function parseDateKey(date: string): number {
  const match = date.match(/([A-Z][a-z]{2})\s+(\d{4})/);
  if (match) return parseInt(match[2]) * 100 + MONTHS[match[1]];
  const yearMatch = date.match(/(\d{4})/);
  if (yearMatch) return parseInt(yearMatch[1]) * 100;
  return 0;
}

export const WORK_ITEMS: WorkItem[] = [
  // --- Roles ---
  {
    id: 'liquid-ai',
    title: 'Started as MTS (ML Research Intern) @ Liquid AI, working on diffusion language models.',
    category: 'role',
    date: 'May 2026',
  },
  {
    id: 'thirdlayer-blog',
    title: 'Transitioned off engineering work into blogging for ThirdLayer instead.',
    category: 'role',
    date: 'Jan 2026',
    links: [{ label: 'Blog', href: 'https://jackfan.dev/blog' }],
  },
  {
    id: 'kempner',
    title: 'Took CS2821r with Prof. Yilun Du. Found it really interesting, so I joined his lab (Embodied Minds Lab).',
    category: 'role',
    date: 'Dec 2025',
  },
  {
    id: 'the-collective',
    title: 'Joined The Collective as a Founding Fellow (on my growth arc). Running monthly high-density dinners in Boston.',
    category: 'role',
    date: 'Nov 2025',
  },
  {
    id: 'thirdlayer',
    title: 'Cold-DM\'d Regina and started as a forward-deployed and engineer at ThirdLayer (YC W25).',
    category: 'role',
    date: 'Sep 2025',
  },
  {
    id: 'series',
    title: 'Solo / founding engineer @ Series. Learned 80% of what I know about full-stack and product engineering (and vibe coding).',
    category: 'role',
    date: 'Apr 2025',
  },
  {
    id: 't4sg-dopf',
    title: 'First board position as director of partnerships and funding for T4SG. Met a TON of cool people / companies, learned how to sell and outreach, and made $9k+ in sponsorships.',
    category: 'role',
    date: 'Dec 2024',
  },
  {
    id: 't4sg',
    title: 'Became a project lead for Harvard T4SG\'s Ersilia project.',
    category: 'role',
    date: 'Oct 2024',
  },
  {
    id: 'htsg',
    title: 'Joined Harvard T4SG. First exposure to proper full-stack engineering, webdev, applied AI work, and collaborative software engineering.',
    category: 'role',
    date: 'Sep 2024',
  },
  {
    id: 'columbia',
    title: 'First research experience (computational neuroscience) @ Columbia University Medical Centre. Genetic causal factors for schizophrenia and psychiatric conditions.',
    category: 'role',
    date: 'Sep 2022',
    links: [{ label: 'Paper', href: 'https://www.biorxiv.org/content/10.1101/2025.03.26.645419v1.full.pdf' }],
  },

  // --- Papers & publications ---
  {
    id: 'block-diffusion',
    title: 'NeurIPS 2026 BeNTo / DiffuLM Workshop acceptance as first author and research co-lead: From Autoregression to Block Diffusion, a general-purpose uniform diffusion LM adapted from the Liquid hybrid LFM architecture.',
    category: 'paper',
    date: 'Sep 2026',
    links: [{ label: 'Paper', href: 'https://openreview.net/pdf?id=7h7pb4WSkn' }],
  },
  {
    id: 'coact-fagen',
    title: 'CoAct accepted as a poster at the ICML 2026 FAGEN Workshop (first author). Also reviewed for FAGEN.',
    category: 'paper',
    date: 'Jun 2026',
    links: [{ label: 'Paper', href: 'https://openreview.net/pdf?id=AvxJqQW1X5' }],
  },
  {
    id: 'setd1a',
    title: 'First paper publication w/ CUMC (biorxiv; Genomic and transcriptomic signatures of SETD1A disruption...)',
    category: 'paper',
    date: 'Mar 2025',
    links: [{ label: 'Paper', href: 'https://www.biorxiv.org/content/10.1101/2025.03.26.645419v1.full.pdf' }],
  },
  {
    id: 'quantum-leap',
    title: 'First book publication: A Quantum Leap Forward, a simple quantum computing explainer intended for other high schoolers interested in the field.',
    category: 'book',
    date: 'Mar 2023',
  },

  // --- Events ---
  {
    id: 'sigma-xi',
    title: 'Became an Associate Member of Sigma Xi, the scientific research honour society.',
    category: 'news',
    date: 'Nov 2026',
  },
  {
    id: 'gates-workshop',
    title: 'Attended Gates Foundation workshop on LLM-based agent memory in Seattle.',
    category: 'event',
    date: 'Mar 2026',
    links: [{ label: 'Blog', href: 'https://jackfan.dev/blog/memory' }],
  },

  // --- Projects ---
  {
    id: 'shape-rl',
    title: 'Credit Where It\'s Due: class project for Harvard CS2823r (Advanced Topics in Modern Machine Learning). Reading LLM hidden states to assign chunk-level credit and improve GRPO sample efficiency.',
    category: 'project',
    date: 'Dec 2026',
    links: [
      { label: 'Poster', href: '/shape_rl_poster.pdf' },
      { label: 'Repo', href: 'https://github.com/itsjackfan/shape-rl' },
    ],
  },
  {
    id: 'cs2420-robot-cache-eviction',
    title: 'Analysing Framewise Causal Importance in Long-Context Robotics Tasks: class project for Harvard CS2420 (Computing at Scale). Causal frame attribution and KV cache eviction for long-context robotic policies on RoboMME.',
    category: 'project',
    date: 'Dec 2026',
    links: [
      { label: 'Writeup', href: '/cs2420_writeup.pdf' },
      { label: 'Repo', href: 'https://github.com/itsjackfan/cs2420-robot-cache-eviction' },
    ],
  },
  {
    id: 'cs2680-diffusion-kernel',
    title: 'Profiling and Fusing the Denoising Step of Uniform-State Diffusion Language Models: class project for Harvard CS2680 (Modern AI Systems: Agents and System Optimizations). Profiling and fused Triton kernels for uniform-state diffusion LMs served through vLLM.',
    category: 'project',
    date: 'Dec 2026',
    links: [
      { label: 'Poster', href: '/cs2680_poster.pdf' },
      { label: 'Blog', href: 'https://github.com/HarvardMadSys/cs2680-blog/pull/79' },
      { label: 'Repo', href: 'https://github.com/itsjackfan/cs2680-diffusion-kernel' },
    ],
  },
  {
    id: 'cs2243-robot-denoising',
    title: 'Diffusion Robot Policies on LIBERO: class project for Harvard CS2243 (Theoretical Foundations of Diffusion Generative Modeling). Improving denoising efficiency of diffusion robot policies and VLA baselines on LIBERO.',
    category: 'project',
    date: 'Dec 2026',
    links: [{ label: 'Repo', href: 'https://github.com/Breakthroughh/CS2243-Project' }],
  },
  {
    id: 'autodiff',
    title: 'Started getting interested in ML and foundations. Built a custom autodiff + backprop engine a la Karpathy micrograd.',
    category: 'project',
    date: 'Dec 2025',
    links: [{ label: 'Repo', href: 'https://github.com/itsjackfan/fpu/blob/main/ml/backprop_pytorch.ipynb' }],
  },
  {
    id: 'graphene',
    title: 'Graphene: class project for Harvard CS1060 (a final foray into proper full-stack eng).',
    category: 'project',
    date: 'Nov 2025',
    links: [{ label: 'Repo', href: 'https://github.com/cs1060f25/graph-project' }],
  },
  {
    id: 'sero',
    title: 'Sero: class project for Harvard ES239 (also part of a final foray into proper full-stack eng).',
    category: 'project',
    date: 'Nov 2025',
    links: [{ label: 'Repo', href: 'https://github.com/itsjackfan/sero' }],
  },
  {
    id: 'knowledger',
    title: 'Where it all started (full-stack, knowledge graphs, applied AI, hating on embeddings, etc.). Built Knowledger, a notetaking app focussed on self-organisation and quick capture.',
    category: 'project',
    date: 'Nov 2024',
    links: [{ label: 'Repo', href: 'https://github.com/knowledger-dev/knowledger' }],
  },
];

export function getAllWorkItems(): WorkItem[] {
  const indexed = WORK_ITEMS.map((item, i) => ({ item, i }));
  indexed.sort((a, b) => {
    const diff = parseDateKey(b.item.date) - parseDateKey(a.item.date);
    return diff !== 0 ? diff : a.i - b.i;
  });
  return indexed.map(({ item }) => item);
}

import type { L } from './types';

interface EducationItem {
  id: string;
  school: L;
  degree: L;
  /** AAAA-MM */
  start: string;
  /** AAAA-MM; ausente = em andamento */
  end?: string;
  /** Logo pixelada em /public/education */
  logo: string;
}

export const education: EducationItem[] = [
  {
    id: 'ufpe-msc',
    school: { pt: 'Centro de Informática UFPE', en: 'Centro de Informática UFPE' },
    degree: { pt: 'Mestrado em Ciência da Computação, Engenharia de Software', en: "Master's degree in Computer Science, Software Engineering" },
    start: '2025-09',
    logo: '/education/ufpe.png',
  },
  {
    id: 'uniamerica',
    school: { pt: 'Uniamérica', en: 'Uniamérica' },
    degree: { pt: 'Pós-Graduação Lato Sensu em Análise de Dados', en: 'Postgraduate Certificate in Data Analytics' },
    start: '2026-01',
    end: '2026-08',
    logo: '/education/uniamerica.png',
  },
  {
    id: 'ufpe-bsc',
    school: { pt: 'Centro de Informática UFPE', en: 'Centro de Informática UFPE' },
    degree: { pt: 'Bacharelado em Engenharia de Computação', en: "Bachelor's degree in Computer Engineering" },
    start: '2020-08',
    end: '2025-08',
    logo: '/education/ufpe.png',
  },
];

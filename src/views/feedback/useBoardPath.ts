import { useParams } from 'react-router';

/** Where this board's pages are: at the root for the person's own, under its link for a shared one. */
export const useBoardPath = () => {
  const { slug } = useParams();
  const base = slug ? `/b/${slug}` : '';
  return {
    home: base || '/',
    roadmap: `${base}/roadmap`,
    create: `${base}/new`,
    item: (id: string) => `${base}/feedback/${id}`,
    edit: (id: string) => `${base}/feedback/${id}/edit`,
  };
};

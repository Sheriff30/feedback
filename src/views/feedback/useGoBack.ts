import { useLocation, useNavigate } from 'react-router';

/** Back to where the person came from in the app, or to `href` when they came straight here. */
export const useGoBack = (href: string) => {
  const { key } = useLocation();
  const navigate = useNavigate();
  return () => void (key === 'default' ? navigate(href, { replace: true }) : navigate(-1));
};

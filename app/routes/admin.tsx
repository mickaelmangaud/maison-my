import { isRouteErrorResponse, useRouteError } from '@remix-run/react';
import { useTranslation } from 'react-i18next';
import { data, LoaderFunctionArgs, MetaFunction, redirect } from '@remix-run/node';
import i18next from '~/lib/i18next.server';
import { createSupabaseServerClient } from '~/lib/supabase.server';
import { Layout } from '~/layout';
import { CONSTANTS } from '~/utils/constants';
import { getPageTitle } from '~/utils/loaders.server';
import styles from '../styles/admin.module.scss';

export const handle = { i18n: 'admin' };

export async function loader({ request }: LoaderFunctionArgs) {
  // Forward refreshed Supabase session cookies, including on the 403
  const { user, role, headers } = await createSupabaseServerClient(request);
  if (!user) {
    throw redirect('/signin', { headers });
  }
  if (role !== 'admin') {
    const t = await i18next.getFixedT(request, 'admin');
    throw data({ title: t('forbidden') }, { status: 403, headers });
  }

  const pageTitle = await getPageTitle({ request, page: 'admin' });

  return data({ pageTitle }, { headers });
}

export const meta: MetaFunction<typeof loader> = ({ data, error }) => {
  const title = data?.pageTitle ?? (isRouteErrorResponse(error) ? error.data?.title : undefined);
  return [{ title: title ? `${CONSTANTS.SITE_NAME} | ${title}` : CONSTANTS.SITE_NAME }];
};

export default function Admin() {
  return (
    <Layout>
      <div className={styles.admin}>
        <div className={styles.content}>
          <h1>Admin</h1>
        </div>
      </div>
    </Layout>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const { t } = useTranslation('admin');
  const message = isRouteErrorResponse(error) && error.status === 403 ? t('forbidden') : t('error');

  return (
    <Layout>
      <div className={styles.admin}>
        <div className={styles.content}>
          <h1>{message}</h1>
        </div>
      </div>
    </Layout>
  );
}

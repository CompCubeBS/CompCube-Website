import type { LayoutServerLoad } from './$types'
import { STAGING, STAGING_PERMISSION } from "$env/static/private";
import {error, redirect} from "@sveltejs/kit";

export const load : LayoutServerLoad = async ({ parent, url})=> {
    const { viewer } = await parent();

    if (!viewer) {
        redirect(303, `auth/login?returnTo=${encodeURIComponent(url.pathname)}`);
    }

    if (STAGING === 'true' && !viewer.roles.map(i => i as string).includes(STAGING_PERMISSION)) {
        error(403, { message: 'staff_only' });
    }

    return;
}
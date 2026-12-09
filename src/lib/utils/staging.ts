import type { Viewer } from "$lib/types";
import {error, redirect} from "@sveltejs/kit";
import {STAGING, STAGING_PERMISSION} from "$env/static/private";

export function protectByStaging(viewer : Viewer | null, url : URL) : void {
    if (!viewer) {
        redirect(303, `auth/login?returnTo=${encodeURIComponent(url.pathname)}`);
    }

    if (STAGING === 'true' && !viewer.roles.map(i => i as string).includes(STAGING_PERMISSION)) {
        error(403, { message: 'staff_only' });
    }
}
import type { LayoutServerLoad } from './$types';
import {protectByStaging} from "$lib/utils/staging";

export const load : LayoutServerLoad = async ({ parent, url})=> {
    const { viewer } = await parent();

    protectByStaging(viewer, url)
}
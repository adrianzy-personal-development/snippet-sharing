import { handle } from '../../../server/api.js';

export const dynamic = 'force-dynamic';

const run = (req) => handle(req);
export { run as GET, run as POST, run as PUT, run as PATCH, run as DELETE };

import {
  getPublicCaretaker,
  listPublicCaretakers,
} from '../services/caretaker-directory.service.js';

export async function listCaretakers(req, res) {
  const result = await listPublicCaretakers(res.locals.validated.query);
  return res.status(200).json(result);
}

export async function getCaretaker(req, res) {
  const caretaker = await getPublicCaretaker(req.params.caretakerId);
  return res.status(200).json({ caretaker });
}

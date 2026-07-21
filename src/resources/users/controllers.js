import { toNumber } from '../../utils/helpers'
import { getAll } from './model'

export const getUsers = async (req, res) => {
  try {
    const users = await getAll(toNumber(req.query.limit, 40), toNumber(req.query.offset, 0))

    res.status(200).json({ data: users })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Something went wrong!' })
  }
}

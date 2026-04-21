const router = require('express').Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/prendaController');

router.use(auth);

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', ctrl.create);
router.patch('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;

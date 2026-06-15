const { Router } = require('express');
const ctrl = require('../controllers/todoController');
const { validateCreate, validateReplace, validatePatch } = require('../middleware/validate');

const router = Router();

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', validateCreate, ctrl.createOne);
router.put('/:id', validateReplace, ctrl.replaceOne);
router.patch('/:id', validatePatch, ctrl.updateOne);
router.delete('/:id', ctrl.deleteOne);

module.exports = router;

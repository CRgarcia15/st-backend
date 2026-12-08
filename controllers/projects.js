//DEPENDENCIES
const router = require("express").Router()
const Project = require('../models/project')
const jwt = require('jsonwebtoken')
const {validateJWT} = require ("../middleware/auth")

//GET ONE PROJECT
router.get("/:id", async (req, res) => {
   try{
        const project = await Project.findById(req.params.id);

        if(!project){
            return res.status(404).json({ message: "Project not found" });
        }

        res.status(200).json(project)
    } catch (error) {
        console.error("Error fetching project:", error)
        res.status(500).json({ message: "Server error"})
    }
})

//GET ALL PROJECT ASSOCIATED TO USER 
router.get("/", validateJWT, async (req, res) => {  
    const userToken = req.headers.authorization.split(' ')[1]
    const tokenDecode = jwt.decode(userToken)
    const userInfo = tokenDecode._id
    const owner = userInfo

    const projectGet = await Project.find({owner: `${owner}`})

    return res.json(projectGet)
 })
 
//CREATE NEW PROJECT
router.post("/create", validateJWT, async (req, res) => {

    const userToken = req.headers.authorization.split(' ')[1]
    const tokenDecode  = jwt.decode(userToken)
    const userinfo = tokenDecode._id
    const owner = userinfo

    const { projectName, dueDate, description } = req.body;
     
    const projectCheck = await Project.findOne({ projectName })
    
    if (projectCheck) {;
        res.status(422)
        res.json({ 'message': 'This project already exists' })
        return;
    }

    const project = await new Project(
        { 
         projectName, 
         dueDate,
         description,
         owner
        }).save()
            .catch((err) => {
                res.status(400).json({
                    message: "An error occured, could not create a new project."
               })
            console.log(err)
        })  
        
    res.status(200)
    res.json(project) 
})

//UPDATE ONE PROJECT
router.put("/:id", validateJWT, (req, res) => {
    Project.findByIdAndUpdate(req.params.id, req.body, ({ new: true }))
        .then((updatedProject) => {
            res.status(200).json(updatedProject),
            {returnNewDocument: true}
        })
        .catch((err) => {
            res.status(400).json({
                message: "An error occured, could not update the project."
            })
        })
})

//DELETE A PROJECT
router.delete("/:id", validateJWT, async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.status(200).json({ message: "Project is deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

//EXPORTS
module.exports = router;
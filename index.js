const express=require("express");
const app=express();
const mongoose=require("mongoose");
const sampleBlogs=require("./Data");
const methodOverride=require("method-override");
const path=require("path");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

async function main(){
     mongoose.connect("mongodb://127.0.0.1:27017/BlogApp")
      .then(() => console.log("✅ Database Connected"))
  .catch(err => console.log(err));

}

main();

const blogSchema=new mongoose.Schema({
    title:{type:String, required:true},
    content:String,
    author:String,
    createdAt:{type:Date, default:Date.now},
    comments:[
        {
            text:String,
            author:String,
            createdAt:{type:Date, default:Date.now} 
        }
    ]
})
const Blog=mongoose.model("Blog",blogSchema);

//show all blogs

app.get('/show',async(req,res)=>{
    const blogs= await Blog.find({});
    res.render("show.ejs",{blogs});
})

//add a new blog

app.get('/blogs/new',async(req,res)=>{
    res.render("newBlog.ejs");
})

app.post('/show',async(req,res)=>{
    const blog=req.body;
    await Blog.insertOne(blog);
    res.redirect("/show");
})

//edit a blog
app.get('/blogs/:id/edit',async(req,res)=>{
    const {id}=req.params;
   const blog = await Blog.findById(id);
res.render("editBlog.ejs", { blog });

})
app.put('/show/:id',async(req,res)=>{
     const {id}=req.params;
     await Blog.findByIdAndUpdate(id, req.body);

     res.redirect("/show");
})
//delete blog
app.delete('/show/:id',async(req,res)=>{
    const {id}=req.params;
    await Blog.findByIdAndDelete(id);
    res.redirect("/show");
})
//view blog
app.get('/blogs/:id/view',async(req,res)=>{
    const {id}=req.params;
    const blog=await Blog.findById(id);
    // await Blog.insertOne()
    res.render("view.ejs",{blog});
})
//add comment

app.post('/blogs/:id/comments', async(req,res)=>{
    const {id} = req.params;
    const {text, author} = req.body;
    const blog = await Blog.findById(id);
    blog.comments.push({ text, author });
    await blog.save();
    res.redirect(`/blogs/${id}/view`);
});


app.get('/',(req,res)=>{
    res.send("Hi, I am root");
})

app.listen(8080,()=>{
    console.log(`App listening on the port 8080`);
})
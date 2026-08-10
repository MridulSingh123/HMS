const pool = require("../config/db");

exports.login = async (req,res)=>{

try{

const {email,password} = req.body;

const result = await pool.query(
"SELECT * FROM users WHERE email=$1 AND password=$2",
[email,password]
);

if(result.rows.length===0){

return res.status(401).json({message:"Invalid credentials"});

}

const user = result.rows[0];

res.json({
userId:user.userid,
name:user.name,
role:user.role,
hostelId:user.hostelid
});

}catch(err){

console.error(err);
res.status(500).json({error:"Login failed"});

}

};
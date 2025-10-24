import dotenv from "dotenv"
dotenv.config()
import express from "express"
import { emailVerificationMailgenContent, sendMail } from "./mailService.js"
import cors from "cors"
import jwt from "jsonwebtoken"

const app = express()

const port = process.env.PORT

app.use(express.json())
app.use(
  cors({
    origin:
      process.env.CORS_ORIGIN === "*"
        ? "*" // This might give CORS error for some origins due to credentials set to true
        : process.env.CORS_ORIGIN?.split(","), // For multiple cors origin for production. Refer https://github.com/hiteshchoudhary/apihub/blob/a846abd7a0795054f48c7eb3e71f3af36478fa96/.env.sample#L12C1-L12C12
    credentials: true,
  })
)

app.get("/", (req, res) => {
  res.send("The mailing server is running fine!!")
})

app.post("/verify-email/:unHashedToken/:token", async (req, res) => {
  const token = req.params.token

  console.log("This is the token: ", token)

  const isTokenValid = jwt.verify(token, process.env.JWT_SECRET)

  if (!isTokenValid) res.send("mtt krr laala")

  const { email } = req.body
  const unHashedToken = req.params.unHashedToken

  console.log("This is the unhsahedToken: ", unHashedToken)

  try {
    await sendMail({
      email,
      subject: "please verify your email",
      mailgenContent: emailVerificationMailgenContent(
        email.split("@")[0],
        `${process.env.BACKEND_ORIGIN}/api/v1/auth/verify-email/${unHashedToken}`
      ),
    })
  } catch (error) {
    console.log("This is the error while sending the mail: ", error.message)
  }

  res
    .status(200)
    .send(
      "<p>Reached the controller and most probably the email is sent !!</p>"
    )
})

app.listen(port, "0.0.0.0", () => {
  console.log("Mail service is listening at the port: ", port)
})

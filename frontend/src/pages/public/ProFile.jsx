import { UserContext } from "../../../context/userContext"
import { useContext } from "react"

export default function ProFile() {
  const { user } = useContext(UserContext)
  return (
    <div>
      <h1>ProFile</h1>
      <h2>Welcome {user?.name}</h2>
    </div>
  )
}

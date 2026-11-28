import { Box } from "@mui/material"
import { Link } from "react-router-dom"

import "./NavigationBar.css"

function NavigationBar({ active }) {
    return (
        <Box>
            <nav>
                <Link to="/escalonador" className={active === "escalonador" ? "active" : "inactive"}>Escalonador</Link>
                <Link to="/armazenamento" className={active === "armazenamento" ? "active" : "inactive"}>Armazenamento</Link>
            </nav>
        </Box>
    )
}

export default NavigationBar
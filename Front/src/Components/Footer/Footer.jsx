import { TableFooter, TableRow, TableCell, Box } from '@mui/material'
import LinkGh from '../../Components/LinkGH.jsx'

import "./Footer.css"

function Footer() {
    return (
        <Box className="mainBox">
            <TableFooter>
                <TableRow>
                    <TableCell colSpan={5} align="center" className="tableCell">
                        <Box className="linkBox">
                            <LinkGh nome="João Gabriel" link="https://github.com/JGabrielRS" />
                            <LinkGh nome="Guilherme Gondim" link="https://github.com/guilhermeglga" />
                            <LinkGh nome="Eric Rodrigues" link="https://github.com/eric-r-g" />
                        </Box>
                    </TableCell>
                </TableRow>
            </TableFooter>
        </Box>
    )
}

export default Footer
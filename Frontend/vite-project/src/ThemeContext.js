import { createContext, useContext } from "react"

export const ThemeContext = createContext(null) //context obj

export const useTheme = () => { //can use the theme anywhere
  return useContext(ThemeContext)
}
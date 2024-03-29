import { NavLink as RouterLink } from "react-router-dom";
import { Box, HStack } from "@chakra-ui/react";

interface Props {
  children: React.ReactNode;
  href: string;
}

export const Links = [
  { name: "Home", href: "/home"},
  { name: "Events", href: "/events"},
  { name: "Resale", href: "/resale"},
];

export const NavItem = ({ children, href }: Props) => {
  return (
    <Box
      as={RouterLink}
      px={2}
      py={1}
      rounded={"md"}
      _hover={{
        textDecoration: "none",
        bg: "gray.600",
      }}
      to={href}
    >
      {({ isActive }: { isActive: boolean }) => (
        <Box
          color={isActive ? "white" : "gray.300"}
          _hover={{
            color: "white",
          }}
          fontWeight={isActive ? "bold" : ""}
        >
          {children}
        </Box>
      )}
    </Box>
  );
};

export const NavLink = () => {
  return (
    <HStack as={"nav"} spacing={4} display={{ base: "none", md: "flex" }}>
      {Links.map((link) => (
        <NavItem key={link.name} href={link.href}>
          {link.name}
        </NavItem>
      ))}
    </HStack>
  );
};

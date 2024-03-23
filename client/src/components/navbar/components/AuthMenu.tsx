import {
  Avatar,
  Button,
  Center,
  HStack,
  Portal,
  Text,
  VStack,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider
} from "@chakra-ui/react";

import { UserData } from "~types/data";

interface AuthMenuProps {
  user?: UserData | null;
  handleSignOutClick: () => void;
}

export const AuthMenu = ({ user, handleSignOutClick }: AuthMenuProps) => {
  return (
    <Menu>
      <MenuButton
        as={Button}
        py={2}
        transition="all 0.3s"
        _focus={{ boxShadow: "none" }}
        rounded={"full"}
        variant={"link"}
        cursor={"pointer"}
        minW={0}
      >
        <HStack>
          <Avatar
            size={"sm"}
            src=""
            name={user?.username}
            referrerPolicy="no-referrer"
          />
          <VStack
            display={{ base: "none", lg: "flex" }}
            alignItems="flex-start"
            spacing="1px"
            ml="2"
          >
            <Text fontSize="sm" color="white">{user?.username}</Text>
            <Text fontSize="xs" color="white">
              {user?.role}
            </Text>
          </VStack>
        </HStack>
      </MenuButton>
      <Portal>
        <MenuList alignItems={"center"} width={"200px"}>
          <br />
          <Center>
            <Avatar
              size={"2xl"}
              src=""
              name={user?.username}
              referrerPolicy="no-referrer"
            />
          </Center>
          <br />
          <Center>
            <p>{user?.username}</p>
          </Center>
          <br />
          <MenuDivider />
          <MenuItem as="a" href="/profile">
            Profile
          </MenuItem>
          <MenuItem onClick={handleSignOutClick}>Logout</MenuItem>
        </MenuList>
      </Portal>
    </Menu>
  );
};

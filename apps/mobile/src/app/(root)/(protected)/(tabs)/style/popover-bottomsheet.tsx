import React from 'react';
import { FlatList } from 'react-native';

import {
  FocusAwareStatusBar,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import { Modal, useModal } from '@/components/ui/core/overlays/modal';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

const menuItems = [
  { id: 'edit', title: 'Edit', icon: '✏️' },
  { id: 'share', title: 'Share', icon: '📤' },
  { id: 'copy', title: 'Copy Link', icon: '🔗' },
  { id: 'bookmark', title: 'Bookmark', icon: '🔖' },
  { id: 'delete', title: 'Delete', icon: '🗑️', destructive: true },
];

const listItems = [
  { id: '1', title: 'Photos', subtitle: '1,234 items' },
  { id: '2', title: 'Videos', subtitle: '56 items' },
  { id: '3', title: 'Documents', subtitle: '89 items' },
  { id: '4', title: 'Audio', subtitle: '23 items' },
  { id: '5', title: 'Downloads', subtitle: '12 items' },
  { id: '6', title: 'Archives', subtitle: '4 items' },
];

export default function PopoverBottomSheetScreen() {
  const menu = useModal();
  const list = useModal();
  const form = useModal();

  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="gap-8 py-6">
            <View className="gap-3">
              <Text className="text-lg font-semibold">Popover</Text>
              <View className="flex-row gap-4">
                <Popover>
                  <PopoverTrigger asChild>
                    <Pressable className="rounded-xl bg-primary-600 px-4 py-2">
                      <Text className="text-white">⚙️ Options</Text>
                    </Pressable>
                  </PopoverTrigger>
                  <PopoverContent className="min-w-[180px] p-2">
                    <PopoverClose asChild>
                      <Pressable className="flex-row items-center rounded-md p-3">
                        <Text className="mr-3 w-5 text-center text-base">
                          👤
                        </Text>
                        <Text className="text-sm">View Profile</Text>
                      </Pressable>
                    </PopoverClose>
                    <PopoverClose asChild>
                      <Pressable className="flex-row items-center rounded-md p-3">
                        <Text className="mr-3 w-5 text-center text-base">
                          ⚙️
                        </Text>
                        <Text className="text-sm">Settings</Text>
                      </Pressable>
                    </PopoverClose>
                    <View className="my-1 h-px bg-neutral-200 dark:bg-neutral-700" />
                    <PopoverClose asChild>
                      <Pressable className="flex-row items-center rounded-md p-3">
                        <Text className="mr-3 w-5 text-center text-base">
                          🚪
                        </Text>
                        <Text className="text-sm">Sign Out</Text>
                      </Pressable>
                    </PopoverClose>
                  </PopoverContent>
                </Popover>

                <Popover>
                  <PopoverTrigger asChild>
                    <Pressable className="rounded-xl bg-primary-600 px-4 py-2">
                      <Text className="text-white">✏️ Actions</Text>
                    </Pressable>
                  </PopoverTrigger>
                  <PopoverContent className="p-2">
                    <PopoverClose asChild>
                      <Pressable className="flex-row items-center rounded-md p-3">
                        <Text className="mr-3 w-5 text-center text-base">
                          📝
                        </Text>
                        <Text className="text-sm">Edit</Text>
                      </Pressable>
                    </PopoverClose>
                    <PopoverClose asChild>
                      <Pressable className="flex-row items-center rounded-md p-3">
                        <Text className="mr-3 w-5 text-center text-base">
                          📋
                        </Text>
                        <Text className="text-sm">Copy</Text>
                      </Pressable>
                    </PopoverClose>
                    <PopoverClose asChild>
                      <Pressable className="flex-row items-center rounded-md p-3">
                        <Text className="mr-3 w-5 text-center text-base">
                          📤
                        </Text>
                        <Text className="text-sm">Share</Text>
                      </Pressable>
                    </PopoverClose>
                  </PopoverContent>
                </Popover>
              </View>
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Bottom Sheet - Menu</Text>
              <Pressable
                className="rounded-xl bg-primary-600 px-4 py-3"
                onPress={() => menu.present()}
              >
                <Text className="text-center text-white">Show Menu</Text>
              </Pressable>
              <Modal ref={menu.ref} snapPoints={['40%']}>
                <View>
                  {menuItems.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      className={`flex-row items-center px-4 py-3 ${idx < menuItems.length - 1 ? 'border-b border-neutral-200 dark:border-neutral-700' : ''}`}
                      onPress={() => menu.dismiss()}
                    >
                      <Text className="mr-4 text-lg">{item.icon}</Text>
                      <Text
                        className={`flex-1 text-base ${item.destructive ? 'text-red-600' : ''}`}
                      >
                        {item.title}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </Modal>
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Bottom Sheet - List</Text>
              <Pressable
                className="rounded-xl bg-primary-600 px-4 py-3"
                onPress={() => list.present()}
              >
                <Text className="text-center text-white">Browse Files</Text>
              </Pressable>
              <Modal
                ref={list.ref}
                title="File Browser"
                snapPoints={['50%', '80%']}
              >
                <FlatList
                  data={listItems}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item, index }) => (
                    <Pressable
                      className={`p-4 ${index < listItems.length - 1 ? 'border-b border-neutral-200 dark:border-neutral-700' : ''}`}
                    >
                      <Text className="font-semibold">{item.title}</Text>
                      <Text className="mt-1 text-neutral-500 dark:text-neutral-400">
                        {item.subtitle}
                      </Text>
                    </Pressable>
                  )}
                  showsVerticalScrollIndicator={false}
                />
              </Modal>
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Bottom Sheet - Form</Text>
              <Pressable
                className="rounded-xl bg-primary-600 px-4 py-3"
                onPress={() => form.present()}
              >
                <Text className="text-center text-white">Edit Profile</Text>
              </Pressable>
              <Modal
                ref={form.ref}
                title="Edit Profile"
                snapPoints={['60%', '80%']}
              >
                <View className="gap-5 px-2">
                  <View className="gap-2">
                    <Text>Name</Text>
                    <View className="rounded-xl border border-neutral-300 p-3 dark:border-neutral-700">
                      <Text>Enter your name</Text>
                    </View>
                  </View>
                  <View className="gap-2">
                    <Text>Email</Text>
                    <View className="rounded-xl border border-neutral-300 p-3 dark:border-neutral-700">
                      <Text>Enter your email</Text>
                    </View>
                  </View>
                  <View className="mt-3 flex-row gap-3">
                    <Pressable
                      className="flex-1 rounded-xl border border-neutral-300 px-4 py-3 dark:border-neutral-700"
                      onPress={() => form.dismiss()}
                    >
                      <Text className="text-center">Cancel</Text>
                    </Pressable>
                    <Pressable
                      className="flex-[2] rounded-xl bg-primary-600 px-4 py-3"
                      onPress={() => form.dismiss()}
                    >
                      <Text className="text-center text-white">Save</Text>
                    </Pressable>
                  </View>
                </View>
              </Modal>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

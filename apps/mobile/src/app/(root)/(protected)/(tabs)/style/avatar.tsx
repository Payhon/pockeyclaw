import {
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  View,
} from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function AvatarDemoScreen() {
  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="gap-8 py-6">
            <View className="flex-row items-center">
              <Avatar
                size={48}
                style={{ borderWidth: 2, borderColor: 'white', zIndex: 4 }}
              >
                <AvatarImage
                  source={{
                    uri: 'https://avatars.githubusercontent.com/u/99088394?v=4',
                  }}
                />
                <AvatarFallback>AB</AvatarFallback>
              </Avatar>

              <Avatar
                size={48}
                style={{
                  borderWidth: 2,
                  borderColor: 'white',
                  marginLeft: -12,
                  zIndex: 3,
                }}
              >
                <AvatarImage
                  source={{
                    uri: 'https://reactnative.dev/img/header_logo.svg',
                  }}
                />
                <AvatarFallback>RN</AvatarFallback>
              </Avatar>

              <Avatar
                size={48}
                style={{
                  borderWidth: 2,
                  borderColor: 'white',
                  marginLeft: -12,
                  zIndex: 2,
                }}
              >
                <AvatarImage
                  source={{
                    uri: 'https://avatars.githubusercontent.com/u/12504344?s=200&v=4',
                  }}
                />
                <AvatarFallback>EX</AvatarFallback>
              </Avatar>

              <Avatar
                size={48}
                style={{
                  borderWidth: 2,
                  borderColor: 'white',
                  marginLeft: -12,
                  zIndex: 1,
                }}
              >
                <AvatarFallback
                  style={{ backgroundColor: '#6b7280' }}
                  textStyle={{ color: 'white', fontSize: 12 }}
                >
                  +5
                </AvatarFallback>
              </Avatar>
            </View>

            <View className="flex-row items-center gap-6">
              <View style={{ position: 'relative' }}>
                <Avatar size={56}>
                  <AvatarImage
                    source={{
                      uri: 'https://avatars.githubusercontent.com/u/99088394?v=4',
                    }}
                  />
                  <AvatarFallback>AB</AvatarFallback>
                </Avatar>
                <View
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    backgroundColor: '#10b981',
                    borderWidth: 2,
                    borderColor: 'white',
                  }}
                />
              </View>

              <View style={{ position: 'relative' }}>
                <Avatar size={56}>
                  <AvatarFallback>NA</AvatarFallback>
                </Avatar>
                <View
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    backgroundColor: '#ef4444',
                    borderWidth: 2,
                    borderColor: 'white',
                  }}
                />
              </View>

              <View style={{ position: 'relative' }}>
                <Avatar size={56}>
                  <AvatarImage
                    source={{
                      uri: 'https://avatars.githubusercontent.com/u/12504344?s=200&v=4',
                    }}
                  />
                  <AvatarFallback>EX</AvatarFallback>
                </Avatar>
                <View
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    backgroundColor: '#f59e0b',
                    borderWidth: 2,
                    borderColor: 'white',
                  }}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

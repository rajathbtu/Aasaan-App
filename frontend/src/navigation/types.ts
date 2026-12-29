import type { CompositeNavigationProp, NavigatorScreenParams, RouteProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type WorkRequestData = {
  id: string;
  [key: string]: any;
};

export type WorkRequestLocation = {
  name?: string;
  description?: string;
  lat?: number;
  lng?: number;
  placeId?: string;
  place_id?: string;
};

export type WorkRequestFlowParams = {
  mode?: 'edit' | 'onboarding' | 'requestcreation';
  serviceId?: string;
  serviceName?: string;
  serviceTags?: string[];
  serviceIconUrl?: string | null;
  serviceColor?: string | null;
  requestTitle?: string;
  selectedTags?: string[];
  selectedLocation?: WorkRequestLocation | null;
  returnToServiceSelection?: boolean;
  returnToTagsRouteKey?: string;
};

export type SPSelectServicesParams = {
  mode?: 'edit' | 'onboarding';
  initialSelected?: string[];
  onDone?: (selected: string[]) => void;
};

export type AuthParamList = {
  Launch: undefined;
  LanguageSelection: { preferred?: string; mode?: 'edit' } | undefined;
  MobileInput: { language?: string } | undefined;
  OTPVerification: { phone?: string; language?: string } | undefined;
};

export type TabParamList = {
  Available: { highlightedRequestId?: string; playVoiceGuide?: boolean } | undefined;
  Create: undefined;
  MyRequests: undefined;
  Profile: undefined;
};

export type RootParamList = {
  Auth: NavigatorScreenParams<AuthParamList> | undefined;
  Main: NavigatorScreenParams<TabParamList> | undefined;
  RoleSelect: { mode?: 'edit' } | undefined;
  SPSelectServices: SPSelectServicesParams | undefined;
  SPOnboardSimple: { data?: string; token?: string } | undefined;
  LocationSelect: WorkRequestFlowParams | undefined;
  NameDetailsUpdate: { language?: string } | undefined;
  WorkRequestAddDetails: WorkRequestFlowParams | undefined;
  WorkRequestSelectTags: WorkRequestFlowParams | undefined;
  WorkRequestCreated: {
    request?: WorkRequestData;
    locationName?: string;
    serviceName?: string;
  } | undefined;
  BoostRequest: { request?: WorkRequestData } | undefined;
  WorkRequestDetails: { id?: string; request?: WorkRequestData } | undefined;
  Notifications: undefined;
  Subscription: undefined;
  ProfileImageModeration: undefined;
  AadhaarKyc: undefined;
  LanguageSelection: { preferred?: string; mode?: 'edit' } | undefined;
};

export type RootNav = NativeStackNavigationProp<RootParamList>;
export type AuthNav = NativeStackNavigationProp<AuthParamList>;
export type TabNav = BottomTabNavigationProp<TabParamList>;
export type AuthOrAppNavigation = CompositeNavigationProp<
  AuthNav,
  RootNav
>;
export type ScreenNav = CompositeNavigationProp<
  TabNav,
  AuthOrAppNavigation
>;

export type AuthOrAppRoute<Name extends keyof AuthParamList & keyof RootParamList> =
  | RouteProp<AuthParamList, Name>
  | RouteProp<RootParamList, Name>;

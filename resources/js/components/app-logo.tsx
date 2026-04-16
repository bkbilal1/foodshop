import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="bg-amber-600 text-white flex aspect-square size-9 items-center justify-center rounded-md">
                <AppLogoIcon className="size-7 text-white" />
            </div>
            <div className="ml-2 grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-bold tracking-wide">ChammanBiryani</span>
                <span className="truncate text-xs text-muted-foreground">Authentic Lahori Taste</span>
            </div>
        </>
    );
}
